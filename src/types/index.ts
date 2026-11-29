export interface Banner {
  id: number | string;
  title?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  /** Site içi yol (ör. "/haber/slug", "/duyuru/slug") veya tam URL */
  targetUrl?: string | null;
  displayOrder: number;
}

export interface Article {
  id: number | string;
  title: string;
  slug?: string;
  content?: string;
  summary?: string | null;
  imageUrl?: string | null;
  publishDate?: string;
  startDate?: string;
  contentType: number; // 0 = News, 1 = Announcement
  createdDate?: string;
}

export interface Branch {
  branchName: string;
  slug: string;
  cityName: string;
  managerName?: string | null;
}

export interface DepartmentMember {
  employeeId: number;
  fullName: string;
  slug: string;
  profilePhotoUrl?: string | null;
  /** "GENEL BAŞKAN YARDIMCISI | Tanıtım & Medya" biçiminde olabilir */
  positionName: string;
  /** 1 = en üst kademe */
  level: number;
  displayOrder: number;
}

export interface Department {
  id: number;
  departmentName: string;
  slug: string;
  description?: string | null;
  members: DepartmentMember[];
}

export interface StaticPage {
  title: string;
  content: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string | null;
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
  hasNextPage?: boolean;
}

export const ContentType = {
  News: 0,
  Announcement: 1,
} as const;
