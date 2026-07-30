import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, of, timeout } from 'rxjs';
import { environment } from '../environments/environment';
import { Activity, Block, CampAgenda, Unit } from './agenda.models';

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private readonly http = inject(HttpClient);
  private readonly units: Unit[] = ['Manada', 'Sección Scout', 'Escultas', 'Rovers'];

  load(): Observable<CampAgenda | null> {
    const cacheKey = Date.now();

    return forkJoin({
      agenda: this.loadSheet('AGENDA', cacheKey),
      blocks: this.loadSheet('BLOQUES', cacheKey),
      responses: this.loadSheet('Respuestas de formulario 1', cacheKey),
    }).pipe(
      timeout(10_000),
      map(({ agenda, blocks, responses }) => this.normalize(agenda, blocks, responses)),
      catchError((error) => {
        console.warn('No se pudo actualizar la agenda desde Google Sheets.', error);
        return of(null);
      }),
    );
  }

  private loadSheet(sheet: string, cacheKey: number): Observable<string[][]> {
    const url =
      `https://docs.google.com/spreadsheets/d/${environment.spreadsheetId}/gviz/tq` +
      `?tqx=out:csv&sheet=${encodeURIComponent(sheet)}&v=${cacheKey}`;

    return this.http
      .get(url, { responseType: 'text' })
      .pipe(map((csv) => this.parseCsv(csv)));
  }

  private normalize(
    agendaRows: string[][],
    blockRows: string[][],
    responseRows: string[][],
  ): CampAgenda {
    const blocks: Block[] = blockRows
      .slice(3)
      .filter((row) => row[0] && row[1])
      .map((row) => ({
        id: Number(row[0]),
        name: row[1],
        time: `${row[2]}–${row[3]}`,
        kind: this.blockKind(row[1]),
      }));

    const blockIndex = new Map(blocks.map((block) => [block.name, block.id]));

    const agendaActivities = agendaRows
      .slice(3)
      .filter((row) => row[0] && row[3])
      .map((row) =>
        this.toActivity(
          row[0],
          row[1],
          row[2],
          row[3],
          this.units.filter((_, index) => row[index + 4] === 'Sí'),
          row[8],
          row[9],
          row[13],
          blockIndex,
        ),
      );

    const formActivities = responseRows
      .slice(1)
      .filter((row) => row[1] && row[4])
      .map((row) => {
        const selectedUnits = (row[5] ?? '')
          .split(',')
          .map((unit) => unit.trim())
          .filter(Boolean);

        return this.toActivity(
          row[1],
          row[2],
          row[3] || row[2],
          row[4],
          this.units.filter((unit) => selectedUnits.includes(unit)),
          row[6],
          row[7],
          row[11],
          blockIndex,
        );
      });

    return {
      updatedAt: new Date().toISOString(),
      blocks,
      activities: this.uniqueActivities([...agendaActivities, ...formActivities]),
    };
  }

  private toActivity(
    date: string,
    startBlock: string,
    endBlock: string,
    title: string,
    units: Unit[],
    detail: string,
    place: string,
    status: string,
    blockIndex: Map<string, number>,
  ): Activity {
    const start = blockIndex.get(startBlock) ?? 1;

    return {
      title,
      date: this.toIsoDate(date),
      start,
      end: blockIndex.get(endBlock) ?? start,
      units,
      place,
      detail,
      status: (status || 'Planificada') as Activity['status'],
    };
  }

  private uniqueActivities(activities: Activity[]): Activity[] {
    const seen = new Set<string>();

    return activities.filter((activity) => {
      const key = [
        activity.date,
        activity.start,
        activity.end,
        activity.title,
        ...activity.units,
      ]
        .join('::')
        .toLocaleLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
  }

  private parseCsv(csv: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let value = '';
    let quoted = false;

    for (let index = 0; index < csv.length; index += 1) {
      const character = csv[index];
      const next = csv[index + 1];

      if (character === '"' && quoted && next === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        quoted = !quoted;
      } else if (character === ',' && !quoted) {
        row.push(value);
        value = '';
      } else if ((character === '\n' || character === '\r') && !quoted) {
        if (character === '\r' && next === '\n') {
          index += 1;
        }
        row.push(value);
        rows.push(row);
        row = [];
        value = '';
      } else {
        value += character;
      }
    }

    if (value || row.length) {
      row.push(value);
      rows.push(row);
    }

    return rows;
  }

  private toIsoDate(value: string): string {
    const [day, month, year] = value.split('/');
    return year && month && day ? `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` : value;
  }

  private blockKind(name: string): Block['kind'] {
    if (['Desayuno y aseo', 'Comida', 'Merienda', 'Cena'].includes(name)) {
      return 'meal';
    }
    if (['Almuerzo', 'Tiempo libre'].includes(name)) {
      return 'break';
    }
    return undefined;
  }
}
