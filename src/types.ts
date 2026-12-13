export type AppLanguage = 'ar' | 'fr';

export type AppRoute =
  | 'home'
  | 'generator'
  | 'website-builder'
  | 'gallery'
  | 'blog'
  | 'article'
  | 'how-it-works'
  | 'guide'
  | 'faq'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'auth'
  | 'dashboard'
  | 'admin';

export type ProductCategory =
  | 'Beauty'
  | 'Supplements'
  | 'Electronics'
  | 'Fashion'
  | 'Fitness'
  | 'Home';

export type DesignLanguage = 'Arabic' | 'Moroccan Darija' | 'French';

export interface ProductFormData {
  productName: string;
  productDescription: string;
  productBenefits: string;
  category: ProductCategory;
  originalPrice: string;
  promotionalPrice: string;
  specialOffer: string;
  targetAudience: string;
  designLanguage: DesignLanguage;
  country: string;
  testimonials: string;
  additionalInstructions: string;
}

export interface GeneratedDesignResult {
  imageDataUrl: string;
  mimeType: string;
  analysis: {
    headline: string;
    subheadline: string;
    problemSolution: string;
    benefitsList: string;
    ctaText: string;
    deliveryNote: string;
  };
}

export interface SavedDesignRecord {
  id: string;
  product_name: string;
  category: string;
  language: string;
  country: string;
  image_data_url: string;
  product_meta: Record<string, unknown>;
  created_at: string;
}

export interface WebsiteProject {
  id: string;
  name: string;
  description: string;
  website_content: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface GeneratedPageRecord {
  id: string;
  website_id: string | null;
  title: string;
  slug: string;
  html_content: string;
  css_content: string;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  title_fr?: string;
  slug: string;
  content: string;
  content_fr?: string;
  excerpt?: string;
  excerpt_fr?: string;
  category: string;
  featured_image?: string;
  language: 'ar' | 'fr';
  seo_title?: string;
  meta_description?: string;
  status: 'draft' | 'published';
  published_at?: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: 'user' | 'admin';
}

export interface PublicSiteSettings {
  adsense_publisher_id: string;
  adsense_enabled: boolean;
  adsense_slots: {
    homepage: string;
    blog: string;
    article: string;
    educational: string;
  };
  ai_default_language: string;
  ai_image_quality: string;
}

export interface PublicConfig {
  supabaseConfigured: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  settings: PublicSiteSettings;
}
