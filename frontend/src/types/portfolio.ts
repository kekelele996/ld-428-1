export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  coverUrl?: string;
  artworkIds: string[];
  createdAt: string;
  updatedAt: string;
}
