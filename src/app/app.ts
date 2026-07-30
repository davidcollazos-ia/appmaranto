import { Component, computed, HostListener, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Activity, Block, Unit } from './agenda.models';
import { AgendaService } from './agenda.service';

interface CampDay {
  iso: string;
  weekday: string;
  day: string;
  month: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly agendaService = inject(AgendaService);
  private refreshTimer?: ReturnType<typeof setInterval>;

  protected readonly units: Unit[] = ['Manada', 'Sección Scout', 'Escultas', 'Rovers'];
  protected readonly selectedUnit = signal<Unit | 'Todas'>('Todas');
  protected readonly selectedDay = signal(0);
  protected readonly dataStatus = signal<'loading' | 'live' | 'offline'>('loading');
  protected readonly lastUpdate = signal<string | null>(null);

  protected readonly blocks = signal<Block[]>([
    { id: 1, name: 'Desayuno y aseo', time: '08:00-09:30', kind: 'meal' },
    { id: 2, name: 'Mañana 1', time: '09:30-11:15' },
    { id: 3, name: 'Almuerzo', time: '11:15-11:45', kind: 'break' },
    { id: 4, name: 'Mañana 2', time: '11:45-13:30' },
    { id: 5, name: 'Comida', time: '13:30-15:00', kind: 'meal' },
    { id: 6, name: 'Tiempo libre', time: '15:00-16:30', kind: 'break' },
    { id: 7, name: 'Tarde 1', time: '16:30-18:00' },
    { id: 8, name: 'Merienda', time: '18:00-18:30', kind: 'meal' },
    { id: 9, name: 'Tarde 2', time: '18:30-20:30' },
    { id: 10, name: 'Cena', time: '20:30-22:00', kind: 'meal' },
    { id: 11, name: 'Actividad nocturna', time: '22:00-23:30' },
  ]);

  protected readonly activities = signal<Activity[]>([
    {
      title: 'Gran juego del bosque',
      date: '2026-08-05',
      start: 2,
      end: 4,
      units: ['Manada', 'Sección Scout'],
      place: 'Bosque',
      detail: 'Actividad conjunta de orientación y pruebas por equipos.',
      status: 'Confirmada',
    },
    {
      title: 'Velada de grupo',
      date: '2026-08-05',
      start: 11,
      end: 11,
      units: ['Manada', 'Sección Scout', 'Escultas', 'Rovers'],
      place: 'Campamento',
      detail: 'Velada conjunta de todas las unidades.',
      status: 'Planificada',
    },
  ]);

  protected readonly days = computed<CampDay[]>(() => {
    const uniqueDates = [...new Set(this.activities().map((activity) => activity.date))].sort();
    return uniqueDates.map((iso) => this.dayFromIso(iso));
  });

  protected readonly selectedDayIso = computed(() => this.days()[this.selectedDay()]?.iso ?? null);

  protected readonly visibleUnits = computed(() =>
    this.selectedUnit() === 'Todas' ? this.units : [this.selectedUnit() as Unit],
  );

  protected readonly currentActivities = computed(() => {
    const day = this.days()[this.selectedDay()];
    return day ? this.activities().filter((activity) => activity.date === day.iso) : [];
  });

  ngOnInit(): void {
    this.refreshAgenda();
    this.refreshTimer = setInterval(() => this.refreshAgenda({ silent: true, preserveSelection: true }), 60_000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }
  }

  @HostListener('window:focus')
  protected onWindowFocus(): void {
    this.refreshAgenda({ silent: true, preserveSelection: true });
  }

  @HostListener('document:visibilitychange')
  protected onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.refreshAgenda({ silent: true, preserveSelection: true });
    }
  }

  protected refreshAgenda(options: { silent?: boolean; preserveSelection?: boolean } = {}): void {
    const silent = options.silent ?? false;
    const preserveSelection = options.preserveSelection ?? false;
    const currentSelectedIso = this.selectedDayIso();

    if (!silent) {
      this.dataStatus.set('loading');
    }

    this.agendaService.load().subscribe((agenda) => {
      if (!agenda) {
        this.dataStatus.set('offline');
        return;
      }

      this.blocks.set(agenda.blocks);
      this.activities.set(agenda.activities.filter((activity) => activity.status !== 'Cancelada'));
      if (!preserveSelection) {
        const nextDayIndex = currentSelectedIso
          ? this.days().findIndex((day) => day.iso === currentSelectedIso)
          : 0;
        this.selectedDay.set(nextDayIndex >= 0 ? nextDayIndex : 0);
      }
      this.lastUpdate.set(agenda.updatedAt);
      this.dataStatus.set('live');
    });
  }

  protected setUnit(unit: Unit | 'Todas'): void {
    this.selectedUnit.set(unit);
    this.refreshAgenda({ silent: true, preserveSelection: true });
  }

  protected setDay(index: number): void {
    this.selectedDay.set(index);
    this.refreshAgenda({ silent: true, preserveSelection: true });
  }

  protected activitiesForBlock(blockId: number, unit: Unit): Activity[] {
    return this.currentActivities().filter(
      (activity) =>
        activity.units.includes(unit) && activity.start <= blockId && activity.end >= blockId,
    );
  }

  protected activityFor(blockId: number, unit: Unit): Activity | undefined {
    return this.activitiesForBlock(blockId, unit)[0];
  }

  protected startsAt(blockId: number, unit: Unit): boolean {
    return this.activityFor(blockId, unit)?.start === blockId;
  }

  protected startsAtMultiple(blockId: number, unit: Unit): Activity[] {
    return this.activitiesForBlock(blockId, unit).filter((activity) => activity.start === blockId);
  }

  protected blockSpan(activity: Activity): string {
    const count = activity.end - activity.start + 1;
    return count === 1 ? '1 bloque' : `${count} bloques`;
  }

  protected unitClass(unit: Unit): string {
    return unit.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(' ', '-');
  }

  protected activitiesForMobile(): Activity[] {
    const unit = this.selectedUnit();
    return this.currentActivities().filter(
      (activity) => unit === 'Todas' || activity.units.includes(unit),
    );
  }

  protected blockLabel(activity: Activity): string {
    const start = this.blocks().find((block) => block.id === activity.start)?.name;
    const end = this.blocks().find((block) => block.id === activity.end)?.name;
    return activity.start === activity.end ? `${start}` : `${start} -> ${end}`;
  }

  protected selectedDayLabel(): CampDay {
    return this.days()[this.selectedDay()] ?? {
      iso: '',
      weekday: 'Sin actividades',
      day: '-',
      month: '',
    };
  }

  private dayFromIso(iso: string): CampDay {
    const date = new Date(`${iso}T12:00:00`);
    const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(date);
    const month = new Intl.DateTimeFormat('es-ES', { month: 'short' })
      .format(date)
      .replace('.', '');

    return {
      iso,
      weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
      day: String(date.getDate()),
      month,
    };
  }
}
