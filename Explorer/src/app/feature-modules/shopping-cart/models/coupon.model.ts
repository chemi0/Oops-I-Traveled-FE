export interface AuthorTourLite {
  id: number;
  title: string;
  price?: number;
}

export interface CouponDto {
  id: number;
  code: string;
  percentage: number;
  validToUtc: string | null;     // ISO string
  tourId: number | null;         // null = važi za sve ture autora
  isActive: boolean;
  createdAtUtc?: string;
}

// Request koji šalješ na backend
export interface CreateCouponRequest {
  code: string;                  // 8 karaktera
  percentage: number;            // (0-100]
  validToUtc: string | null;     // opcionalno
  tourId: number | null;         // null = sve ture autora
}
