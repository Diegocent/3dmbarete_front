/** Tipos alineados con la API / Prisma (sin dependencia @prisma/client). */

export type AdminProduct = {
  id: string;
  category: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  imagesJson: string;
  specsFileUrl: string | null;
  technicalTip: string | null;
  priceCents: number | null;
  stock: number;
  loyaltyOnly: boolean;
  requestQuoteOnly: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrderAdminRow = {
  id: string;
  userId: string | null;
  guestEmail: string | null;
  guestName: string | null;
  guestPhone: string | null;
  guestAddress: string | null;
  itemsJson: string;
  status: string;
  notes: string | null;
  expiresAt: string | null;
  createdAt: string;
  user: { id: string; email: string; name: string | null } | null;
};

export type AdminUserRow = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  loyaltyExpiresAt: string | null;
  createdAt: string;
};

export type LoyaltyCodeRow = {
  id: string;
  code: string;
  usedById: string | null;
  usedAt: string | null;
  isActive: boolean;
  validityDays: number;
  expiresAt: string;
  createdAt: string;
};

export type PartnerCompanyRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  location: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  imageUrl: string | null;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};
