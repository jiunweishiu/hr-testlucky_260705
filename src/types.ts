export interface Participant {
  id: string;
  name: string;
  department?: string;
  email?: string;
  extra?: Record<string, string>;
}

export interface Group {
  id: string;
  name: string;
  members: Participant[];
}

export interface DrawHistoryItem {
  id: string;
  participant: Participant;
  prizeName: string;
  drawnAt: Date;
}
