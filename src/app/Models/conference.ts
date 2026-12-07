export interface Conference {
  id: number;
  title: string;
  description: string;
  date: Date;
  place: string;
  maxParticipants: number;
  nbParticipants: number;
}

// L'identifiant et le nombre initial de participants sont attribués par le service.
export type NewConference = Omit<Conference, 'id' | 'nbParticipants'>;
