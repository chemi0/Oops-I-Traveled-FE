export interface Journal {
  id: number;
  title: string;
  location: string;
  status: any; // ili string | number
  createdAt: string;
  userId: number;
  content?: string;
  publishedBlogId?: number | null;
}

export interface JournalCreateDto {
  title: string;
  content?: string;
  locationName: string;
  latitude: number;
  longitude: number;
  images: string[];
  videos: string[];
  publishAsBlog: boolean;
}
