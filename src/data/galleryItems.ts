import type { ProductCategory } from '../types';

export interface GalleryExample {
  id: string;
  category: ProductCategory;
  image: string;
  titleAr: string;
  titleFr: string;
  headlineAr: string;
  headlineFr: string;
  promoPrice: string;
  originalPrice: string;
  paletteLabel: string;
}

export const GALLERY_EXAMPLES: GalleryExample[] = [
  {
    id: 'ex-beauty',
    category: 'Beauty',
    image: '/src/assets/images/gallery_beauty_916_1797167120795.jpg',
    titleAr: 'سيروم روز بوتانيك للبشرة',
    titleFr: 'Sérum Éclat Rose Botanique',
    headlineAr: 'إشراقة طبيعية وتفتيح فوري للبشرة في 7 أيام',
    headlineFr: 'Éclat naturel et hydratation intense dès 7 jours',
    promoPrice: '199 DH',
    originalPrice: '320 DH',
    paletteLabel: 'Pink & Silk Editorial',
  },
  {
    id: 'ex-supplements',
    category: 'Supplements',
    image: '/src/assets/images/gallery_supplements_916_1797167118009.jpg',
    titleAr: 'مكمل أوكاليبتوس الطبيعي للمناعة',
    titleFr: 'Complexe Bio Immunité Eucalyptus',
    headlineAr: 'طاقة يومية ومناعة قوية بمكونات نباتية 100%',
    headlineFr: 'Vitalité quotidienne et immunité 100% naturelle',
    promoPrice: '249 DH',
    originalPrice: '360 DH',
    paletteLabel: 'Botanical Green & Stone',
  },
  {
    id: 'ex-electronics',
    category: 'Electronics',
    image: '/src/assets/images/gallery_electronics_916_1797167119354.jpg',
    titleAr: 'سماعات AXON Pro عازلة للضوضاء',
    titleFr: 'Casque AXON Pro Réduction de Bruit',
    headlineAr: 'صوت نقي وعزل ذكي للضجيج حتى 45 ساعة',
    headlineFr: 'Audio haute fidélité et autonomie 45 heures',
    promoPrice: '599 DH',
    originalPrice: '890 DH',
    paletteLabel: 'Obsidian Tech & Blue Rim',
  },
  {
    id: 'ex-fashion',
    category: 'Fashion',
    image: '/src/assets/images/gallery_fashion_916_1797167120789.jpg',
    titleAr: 'حقيبة جلدية فاخرة مع ساعة كلاسيكية',
    titleFr: 'Sac Cuir Structuré & Montre Dorée',
    headlineAr: 'أناقة عصرية تمنح إطلالتك حضوراً استثنائياً',
    headlineFr: 'Élégance intemporelle en cuir véritable',
    promoPrice: '450 DH',
    originalPrice: '690 DH',
    paletteLabel: 'Warm Limestone Luxury',
  },
  {
    id: 'ex-fitness',
    category: 'Fitness',
    image: '/src/assets/images/gallery_fitness_916_1797167120749.jpg',
    titleAr: 'مجموعة الترطيب الذكية وحبل القفز الرياضي',
    titleFr: 'Kit Hydratation Smart & Corde Lestée',
    headlineAr: 'ضاعف أداءك الرياضي وتابع ترطيب جسمك بدقة',
    headlineFr: 'Performance athlétique et suivi hydratation',
    promoPrice: '289 DH',
    originalPrice: '420 DH',
    paletteLabel: 'Energetic Charcoal & Mist',
  },
  {
    id: 'ex-home',
    category: 'Home',
    image: '/src/assets/images/blog_ecommerce_hero_1797167121538.jpg',
    titleAr: 'تجهيز استوديو المنزل والتصوير التجاري',
    titleFr: 'Pack Studio Bureau & Éclairage Moderne',
    headlineAr: 'ارتقِ بمساحة عملك ومنتجاتك بتصميم عملي أنيق',
    headlineFr: 'Espace de travail moderne et productivité optimale',
    promoPrice: '790 DH',
    originalPrice: '1150 DH',
    paletteLabel: 'Architectural White & Violet',
  },
];
