export interface Student {
  id: string;
  name: string;
  seatNumber?: number | string;
}

export interface DrawRecord {
  id: string;
  student: Student;
  drawnAt: number; // timestamp
  round: number;
}

export interface StudentGroup {
  id: number;
  name: string;
  color: string;
  themeClass: {
    bg: string;
    border: string;
    badge: string;
    text: string;
    chipBg: string;
  };
  members: Student[];
  leaderId?: string;
}

export type GroupMode = 'bySize' | 'byCount';
