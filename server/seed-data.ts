export interface SeedBlogPost {
  id: string;
  title: string;
  title_fr: string;
  slug: string;
  excerpt: string;
  excerpt_fr: string;
  content: string;
  content_fr: string;
  category: string;
  featured_image: string;
  language: 'ar' | 'fr';
  seo_title: string;
  meta_description: string;
  status: 'published' | 'draft';
  published_at: string;
  created_at: string;
}

export const SEED_BLOG_POSTS: SeedBlogPost[] = [
  {
    id: 'post-vertical-9-16-ads',
    title: 'لماذا تتفوق صفحات الهبوط العمودية 9:16 في إعلانات التجارة الإلكترونية على الهاتف؟',
    title_fr: 'Pourquoi les landing pages verticales 9:16 dominent la conversion mobile en e-commerce',
    slug: 'vertical-9-16-landing-pages-ecommerce',
    excerpt: 'تحليل عملي لتجربة المشتري عبر الهاتف وكيف يرفع التصميم العمودي المتكامل معدل التحويل ويقلل تشتت الانتباه في الحملات الإعلانية.',
    excerpt_fr: "Analyse pratique du parcours d'achat mobile et de l'impact d'une affiche verticale 9:16 structurée sur le taux de conversion.",
    content: `## ثورة التسوق عبر الهاتف في العالم العربي وأوروبا

أكثر من 86% من نقرات إعلانات فيسبوك وتيك توك وإنستغرام تأتي اليوم من شاشات الهواتف الذكية العمودية. عندما ينتقل العميل من فيديو عمودي 9:16 إلى صفحة بطيئة أو متناثرة، ينخفض معدل التحويل بشكل حاد خلال الثواني الثلاث الأولى.

### ما الذي يجعل الصورة الإعلانية العمودية 9:16 أكثر إقناعاً؟

1. **وحدة بصرية متكاملة**: بدلاً من تحميل عشرات العناصر المنفصلة، تمنحك صفحة الهبوط المصممة كصورة عمودية متكاملة تسلسلاً بصرياً فورياً يجمع العنوان الجذاب، وصورة المنتج الأصلية، والمزايا الأساسية، والسعر الترويجي في إطار واحد.
2. **الحفاظ على هوية العبوة**: ثقة المشتري تعتمد على رؤية المنتج الحقيقي بوضوح دون تشويه أو فلاتر مبالغ فيها.
3. **وضوح العرض والضمان**: إظهار السعر قبل الخصم وبعده مع تفاصيل الدفع عند الاستلام والتوصيل السريع يزيل التردد فوراً.

### كيف تستفيد من LANDGO؟

باستخدام LANDGO، يكفي رفع صورة منتجك وإدخال السعر والفئة المستهدفة ليقوم الذكاء الاصطناعي ببناء تركيبة إعلانية متوازنة بصيغة 9:16 جاهزة للنشر في صفحات الدفع عند الاستلام أو القصص الإعلانية.`,
    content_fr: `## La révolution du shopping mobile

Plus de 86 % des clics publicitaires sur TikTok, Instagram et Facebook proviennent d'écrans verticaux. Lorsqu'un acheteur passe d'une vidéo 9:16 à une page lente ou mal structurée, le taux de rebond explose dès les trois premières secondes.

### Les 3 piliers d'une landing page visuelle 9:16 performante

1. **Hiérarchie visuelle immédiate** : En réunissant le titre principal, le visuel produit fidèle, la proposition de valeur, l'offre promotionnelle et l'appel à l'action dans une composition verticale unique, le client comprend l'offre sans effort.
2. **Préservation authentique du packaging** : La confiance repose sur une représentation fidèle du produit réel dans un environnement studio adapté à sa catégorie.
3. **Clarté du prix et de la livraison** : L'affichage net du prix barré, du prix promo et des conditions de paiement à la livraison lève les objections instantanément.

### Passer à l'action avec LANDGO

Importez simplement la photo de votre produit, précisez votre audience et obtenez un visuel vertical 9:16 haute résolution prêt pour vos campagnes publicitaires et pages produit.`,
    category: 'E-commerce',
    featured_image: '/src/assets/images/blog_ecommerce_hero_1797167121538.jpg',
    language: 'ar',
    seo_title: 'صفحات الهبوط العمودية 9:16 في التجارة الإلكترونية | LANDGO',
    meta_description: 'تعرف على أسباب تفوق تصاميم صفحات الهبوط العمودية 9:16 في رفع مبيعات التجارة الإلكترونية وتقليل تكلفة النقرة.',
    status: 'published',
    published_at: '2026-11-18T10:00:00Z',
    created_at: '2026-11-18T10:00:00Z',
  },
  {
    id: 'post-facebook-ads-creative',
    title: 'استراتيجيات تصميم إعلانات فيسبوك وتيك توك لرفع العائد على الإنفاق الإعلاني (ROAS)',
    title_fr: 'Stratégies créatives Facebook & TikTok Ads pour maximiser votre ROAS',
    slug: 'facebook-ads-creative-roas-strategy',
    excerpt: 'دليل منهجي لكتابة الخطاف التسويقي واختيار الألوان المناسبة لكل فئة منتجات من التجميل إلى الإلكترونيات.',
    excerpt_fr: 'Guide méthodique pour rédiger vos accroches marketing et choisir la palette idéale selon votre secteur.',
    content: `## الخوارزميات تكافئ التصميم الواضح

لم تعد الاستهدافات الدقيقة وحدها كافية في إعلانات ميتا؛ التصميم الإبداعي نفسه هو أداة الاستهداف الأولى اليوم.

### قواعد الألوان حسب فئة المنتج

- **منتجات التجميل والعناية**: تدرجات الوردي الهادئ والأبيض الحريري تمنح إحساساً بالنقاء والفخامة.
- **المكملات الغذائية**: الأخضر الطبيعي والخشب الحجري يرسخان مصداقية المكونات العضوية.
- **الإلكترونيات**: الخلفيات الداكنة مع إضاءة حواف زرقاء باردة تبرز الدقة التقنية.
- **اللياقة البدنية**: التباين القوي والزوايا الحادة توحي بالطاقة والنتائج السريعة.

### قاعدة الثواني الثلاث الأولى

اجعل العنوان الرئيسي يطرح المشكلة والنتيجة في سطر واحد قصير، وضع صورة المنتج في الثلث الأوسط بوضوح تام، ثم اختم بعرض السعر الترويجي وزر الطلب.`,
    content_fr: `## La créa est devenue le premier levier de ciblage

Sur Meta Ads et TikTok Ads, la qualité du visuel publicitaire détermine directement le coût par acquisition et la pertinence de l'audience atteinte par l'algorithme.

### Adapter la direction artistique à chaque niche

- **Beauté & Soins** : Tons pastel rosés, textures soyeuses et éclairage studio doux.
- **Compléments alimentaires** : Palette verte botanique, pierre naturelle et transparence.
- **Électronique** : Ambiance sombre futuriste et reflets métalliques bleutés.
- **Fitness** : Contrastes marqués et composition dynamique.

### Structurer l'offre sans surcharge

Un bon visuel publicitaire évite le texte superflu : un titre orienté bénéfice, 3 avantages clés lisibles, un bloc prix clair et une garantie de livraison suffisent pour convertir.`,
    category: 'Facebook Ads',
    featured_image: '/src/assets/images/gallery_electronics_916_1797167119354.jpg',
    language: 'ar',
    seo_title: 'تصميم إعلانات فيسبوك ورفع ROAS | مدونة LANDGO',
    meta_description: 'خطوات عملية لتصميم إعلانات فيسبوك وتيك توك عالية التحويل مع اختيار الألوان والخطاف التسويقي المناسب.',
    status: 'published',
    published_at: '2026-11-25T10:00:00Z',
    created_at: '2026-11-25T10:00:00Z',
  },
  {
    id: 'post-ai-marketing-darija',
    title: 'أهمية التسويق بالدارجة المغربية والعربية الفصحى في الحملات المحلية',
    title_fr: "L'impact de la localisation linguistique (Arabe, Darija & Français) sur vos campagnes",
    slug: 'ai-marketing-localization-ar-fr-darija',
    excerpt: 'كيف يؤدي تخصيص لغة صفحة الهبوط حسب الدولة والجمهور المستهدف إلى مضاعفة الثقة وتقليل معدل المرتجعات.',
    excerpt_fr: 'Comment adapter la langue de vos pages et visuels publicitaires au marché cible pour multiplier les commandes.',
    content: `## العميل يشتري باللغة التي يفكر بها

عندما تستهدف أسواق شمال أفريقيا أو الخليج أو أوروبا، فإن استخدام نفس النص المترجم حرفياً يضعف التأثير العاطفي للإعلان.

### متى تختار العربية، الدارجة المغربية، أو الفرنسية؟

- **العربية الفصحى المبسطة**: مثالية للمنتجات التعليمية، الإلكترونيات، والتجارة العابرة للدول الخليجية والمشرقية.
- **الدارجة المغربية**: تحقق أعلى تفاعل في إعلانات التجارة الإلكترونية والدفع عند الاستلام داخل المغرب لأنها قريبة من حديث العميل اليومي.
- **الفرنسية**: أساسية لمنتجات التجميل الفاخرة، الأزياء، والأسواق الأوروبية والناطقة بالفرنسية.

يتيح لك محرك LANDGO اختيار لغة التصميم والدولة المستهدفة بدقة ليصوغ العناوين وتفاصيل العرض باللهجة والعملة المناسبة تلقائياً.`,
    content_fr: `## Parler la vraie langue de votre client

Une campagne e-commerce performante repose sur la proximité culturelle. Traduire mot à mot un argumentaire nuit souvent à la crédibilité d'une marque.

### Choisir la bonne langue selon le marché

- **Arabe standard moderne** : Idéal pour les campagnes régionales MENA et les produits technologiques.
- **Darija marocaine** : Redoutable pour les offres Cash on Delivery au Maroc grâce à son authenticité immédiate.
- **Français** : Incontournable pour le positionnement beauté, mode, luxe et les marchés francophones.

Avec LANDGO, sélectionnez la langue et le pays cible avant la génération pour obtenir un visuel 9:16 ou un site web parfaitement localisé.`,
    category: 'AI Marketing',
    featured_image: '/src/assets/images/gallery_beauty_916_1797167120795.jpg',
    language: 'fr',
    seo_title: 'التسويق الرقمي متعدد اللغات بالذكاء الاصطناعي | LANDGO',
    meta_description: 'اكتشف كيف يضاعف تخصيص لغة صفحة الهبوط بالعربية والدارجة والفرنسية معدل التحويل في التجارة الإلكترونية.',
    status: 'published',
    published_at: '2026-12-02T10:00:00Z',
    created_at: '2026-12-02T10:00:00Z',
  },
  {
    id: 'post-product-photography-tips',
    title: 'كيف تلتقط صورة منتج نظيفة بالهاتف لتحصل على أفضل نتائج من الذكاء الاصطناعي؟',
    title_fr: 'Réussir sa photo produit au smartphone pour des rendus IA studio impeccables',
    slug: 'product-photography-smartphone-ai-tips',
    excerpt: 'نصائح بسيطة للإضاءة والزاوية والتركيز تجعل الذكاء الاصطناعي يحافظ على تفاصيل عبوة منتجك بدقة استوديو احترافية.',
    excerpt_fr: 'Conseils simples de lumière et de cadrage pour préserver fidèlement votre packaging lors de la génération IA.',
    content: `## الصورة المرجعية هي الأساس

كلما كانت صورة المنتج المرفوعة واضحة ومضاءة جيداً، استطاع الذكاء الاصطناعي تحليل الشعار والنصوص على العبوة وإعادة توظيفها داخل تصميم 9:16 احترافي دون أي تشويه.

### 4 خطوات قبل التصوير بالهاتف

1. **إضاءة النافذة الجانبية**: تجنب الفلاش المباشر الذي يخلق انعكاسات حادة على الزجاج والبلاستيك.
2. **خلفية موحدة محايدة**: ضع المنتج أمام جدار أبيض أو طاولة خشبية بسيطة.
3. **مسافة متوازنة**: اترك هامشاً بسيطاً حول المنتج ولا تقص حواف العبوة.
4. **زاوية مستقيمة أو مائلة قليلاً**: التقط الصورة بمستوى العين لتظهر بيانات العلامة التجارية بوضوح.`,
    content_fr: `## La qualité de l'image source fait la différence

Plus votre photo de référence est nette, plus l'intelligence artificielle conserve fidèlement les étiquettes, les reflets et les proportions exactes de votre produit dans la composition 9:16 finale.

### 4 réflexes simples au smartphone

1. **Privilégiez la lumière naturelle latérale** près d'une fenêtre et coupez le flash direct.
2. **Utilisez un fond neutre** (mur clair ou table unie) pour faciliter la lecture des contours.
3. **Cadrez avec de l'air autour du produit** sans couper le haut ni le bas du packaging.
4. **Nettoyez la lentille** et shootez à hauteur du produit pour éviter les déformations de perspective.`,
    category: 'Product Photography',
    featured_image: '/src/assets/images/gallery_supplements_916_1797167118009.jpg',
    language: 'ar',
    seo_title: 'تصوير المنتجات بالهاتف لتصاميم الذكاء الاصطناعي | LANDGO',
    meta_description: 'أفضل الممارسات لتصوير منتجك بالهاتف قبل رفعه إلى LANDGO للحصول على صفحة هبوط إعلانية عالية الدقة.',
    status: 'published',
    published_at: '2026-12-08T10:00:00Z',
    created_at: '2026-12-08T10:00:00Z',
  },
];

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

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  adsense_publisher_id: process.env.ADSENSE_PUBLISHER_ID || '',
  adsense_enabled: Boolean(process.env.ADSENSE_PUBLISHER_ID),
  adsense_slots: {
    homepage: '',
    blog: '',
    article: '',
    educational: '',
  },
  ai_default_language: 'ar',
  ai_image_quality: 'high',
};
