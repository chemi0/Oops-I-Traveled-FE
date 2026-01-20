export interface Journal {
  id: number;
  title: string;
  status: any; // ili string | number
  createdAt: string;
  userId: number;
  content?: string;
  publishedBlogId?: number | null;
  
  locationName: string;
  latitude: number;
  longitude: number;

  images: string[];
  videos: string[];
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
