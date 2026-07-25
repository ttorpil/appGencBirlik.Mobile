export interface Banner {
  id: string;
  imageUrl: string;
  link?: string;
  title?: string;
  displayOrder: number;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  summary?: string;
  imageUrl?: string;
  publishDate?: string;
  startDate?: string;
  contentType: number; // 0 = News, 1 = Announcement
  createdDate: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errorCode?: string | null;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}
