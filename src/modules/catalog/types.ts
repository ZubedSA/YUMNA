export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  templateCount: number;
  accentColor: string;
}

export interface CatalogTemplateFeature {
  featureKey: string;
  label: string;
  description?: string | null;
}

export interface TemplateDemoData {
  styleLabel?: string;
  coverImageUrl?: string;
  stageDarkColor?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  eventIsoDate: string;
  timeLabel: string;
  venueName: string;
  venueAddress: string;
  hostLine: string;
  openingQuote: string;
  themeBg: string;
  themeSurface: string;
  themePrimary: string;
  themeAccent: string;
  themeText: string;
  highlights: Array<{ label: string; value: string; detail?: string }>;
  galleryCaptions: string[];
  hasMusic: boolean;
  hasRsvp: boolean;
  hasGuestbook: boolean;
  hasDigitalGift: boolean;
  giftAccount?: { bank: string; number: string; holder: string };
}

export interface CatalogTemplate {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  basePrice: number;
  isFeatured: boolean;
  viewCount: number;
  usageCount: number;
  version: string;
  features: CatalogTemplateFeature[];
  demoData: TemplateDemoData;
  createdAt: string;
}

export interface CatalogPackageFeature {
  featureKey: string;
  label: string;
  value: string | null;
  isEnabled: boolean;
}

export interface CatalogPackage {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  activeDays: number;
  maxPhotos: number;
  maxVideos: number;
  isPopular: boolean;
  sortOrder: number;
  features: CatalogPackageFeature[];
}

export interface CatalogFaq {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface CatalogTestimonial {
  id: string;
  authorName: string;
  authorRole: string | null;
  content: string;
  rating: number;
}

export type TemplateSortOption =
  | "featured"
  | "popular"
  | "newest"
  | "price_asc"
  | "price_desc";

export interface TemplateFilterParams {
  categorySlug?: string;
  query?: string;
  sort?: TemplateSortOption;
  maxPrice?: number;
}
