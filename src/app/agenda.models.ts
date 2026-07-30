export type Unit = 'Manada' | 'Sección Scout' | 'Escultas' | 'Rovers';

export interface Block {
  id: number;
  name: string;
  time: string;
  kind?: 'meal' | 'break';
}

export interface Activity {
  id: string;
  title: string;
  date: string;
  start: number;
  end: number;
  units: Unit[];
  place: string;
  detail: string;
  status: 'Confirmada' | 'Planificada' | 'Modificada' | 'Cancelada';
}

export interface CampAgenda {
  updatedAt: string;
  blocks: Block[];
  activities: Activity[];
}
