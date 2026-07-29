import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, timeout } from 'rxjs';
import { environment } from '../environments/environment';
import { Activity, Block, CampAgenda, Unit } from './agenda.models';

interface ApiBlock {
  order: number;
  name: string;
  startTime: string;
  endTime: string;
}

interface ApiActivity {
  date: string;
  startBlock: string;
  endBlock: string;
  title: string;
  units: Unit[];
  description: string;
  place: string;
  status: Activity['status'];
}

interface AgendaApiResponse {
  updatedAt: string;
  blocks: ApiBlock[];
  activities: ApiActivity[];
}

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private readonly http = inject(HttpClient);

  load(): Observable<CampAgenda | null> {
    if (!environment.agendaApiUrl) {
      return of(null);
    }

    return this.http
      .get<AgendaApiResponse>(`${environment.agendaApiUrl}?v=${Date.now()}`, {
        withCredentials: true,
      })
      .pipe(
        timeout(8000),
        map((response) => this.normalize(response)),
        catchError((error) => {
          console.warn('No se pudo actualizar la agenda desde Google Sheets.', error);
          return of(null);
        }),
      );
  }

  private normalize(response: AgendaApiResponse): CampAgenda {
    const blockIndex = new Map(response.blocks.map((block) => [block.name, block.order]));

    const blocks: Block[] = response.blocks.map((block) => ({
      id: block.order,
      name: block.name,
      time: `${block.startTime}–${block.endTime}`,
      kind: this.blockKind(block.name),
    }));

    const activities: Activity[] = response.activities
      .filter((activity) => activity.title && activity.date)
      .map((activity) => ({
        title: activity.title,
        date: this.toIsoDate(activity.date),
        start: blockIndex.get(activity.startBlock) ?? 1,
        end: blockIndex.get(activity.endBlock) ?? blockIndex.get(activity.startBlock) ?? 1,
        units: activity.units,
        place: activity.place,
        detail: activity.description,
        status: activity.status || 'Planificada',
      }));

    return {
      updatedAt: response.updatedAt,
      blocks,
      activities,
    };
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
