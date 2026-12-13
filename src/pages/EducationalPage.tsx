import { useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { AppLanguage, AppRoute, PublicSiteSettings } from '../types';
import { AdSenseSlot } from '../components/AdSenseSlot';

interface EducationalPageProps {
  lang: AppLanguage;
  page: Extract<
    AppRoute,
    'how-it-works' | 'guide' | 'faq' | 'about' | 'contact' | 'privacy' | 'terms' | 'cookies'
  >;
  settings: PublicSiteSettings | null;
}

const CONTENT_AR: Record<
  EducationalPageProps['page'],
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  'how-it-works': {
    title: 'كيف يعمل LANDGO',
    subtitle: 'من صورة منتج واحدة إلى صفحة هبوط إعلانية عمودية 9:16 أو موقع إلكتروني كامل.',
    sections: [
      {
        heading: '01. رفع صورة المنتج وبيانات العرض',
        body: 'ابدأ برفع صورة واضحة لمنتجك بصيغة PNG أو JPG أو WebP، ثم أدخل اسم المنتج، الفوائد، السعر الأصلي والسعر الترويجي، والبلد المستهدف ولغة التصميم (العربية، الدارجة المغربية، أو الفرنسية).',
      },
      {
        heading: '02. التحليل البصري وبناء المحتوى الإعلاني',
        body: 'يقوم محرك الذكاء الاصطناعي بتحليل شكل العبوة وألوانها وأبرز عناصر التغليف، ثم يصيغ عنواناً رئيسياً جذاباً، ومزايا واضحة، وعرضاً سعرياً ومعلومات التوصيل.',
      },
      {
        heading: '03. إخراج صورة واحدة متكاملة بنسبة 9:16',
        body: 'بدلاً من مقاطع منفصلة أو صفحات معقدة، تحصل على تصميم إعلاني عمودي واحد متكامل بأبعاد 1080×1920 جاهز للتحميل بصيغة PNG واستخدامه في متجرك أو إعلاناتك.',
      },
    ],
  },
  guide: {
    title: 'دليل استخدام LANDGO',
    subtitle: 'أفضل الممارسات للحصول على نتائج إعلانية عالية التحويل من المحاولة الأولى.',
    sections: [
      {
        heading: 'تحضير صورة المنتج',
        body: 'استخدم صورة بإضاءة واضحة وخلفية غير مزدحمة مع ظهور كامل تفاصيل العبوة. تجنب الصور المقتصة أو منخفضة الدقة للحصول على أفضل دمج إعلاني.',
      },
      {
        heading: 'صياغة الفوائد والعرض الترويجي',
        body: 'اكتب 3 إلى 4 فوائد ملموسة ومختصرة. وضّح السعر قبل الخصم وبعده، وأضف تفاصيل التوصيل السريع أو الدفع عند الاستلام لرفع ثقة المشتري.',
      },
      {
        heading: 'استخدام باني المواقع بالذكاء الاصطناعي',
        body: 'إذا كنت تحتاج إلى موقع ويب كامل بجانب الصورة الإعلانية، انتقل إلى قسم بناء المواقع، صف مشروعك، عاين النتيجة على شاشة الهاتف والحاسوب، وعدّل الكود ثم احفظه في حسابك.',
      },
    ],
  },
  faq: {
    title: 'الأسئلة الشائعة حول LANDGO',
    subtitle: 'إجابات واضحة حول آلية التوليد، اللغات، الصيغ، وحفظ المشاريع.',
    sections: [
      {
        heading: 'هل المخرجات عبارة عن صورة واحدة فعلاً أم صفحات HTML؟',
        body: 'في مولد صفحات الهبوط 9:16، المخرج الأساسي هو صورة إعلانية واحدة متكاملة بصيغة PNG ونسبة 9:16. أما باني المواقع المستقل فينشئ صفحات HTML و CSS لمن يريد موقعاً كاملاً.',
      },
      {
        heading: 'ما اللغات التي يدعمها الذكاء الاصطناعي في النصوص؟',
        body: 'يدعم LANDGO اللغة العربية الفصحى، والدارجة المغربية، واللغة الفرنسية حسب اختيارك في نموذج التوليد.',
      },
      {
        heading: 'كيف أحفظ تصاميمي ومشاريعي للرجوع إليها لاحقاً؟',
        body: 'بمجرد تسجيل الدخول إلى حسابك عبر Supabase، يمكنك حفظ أي صورة 9:16 أو مشروع موقع والوصول إليه من لوحة التحكم الخاصة بك في أي وقت.',
      },
    ],
  },
  about: {
    title: 'من نحن — LANDGO',
    subtitle: 'منصة ذكاء اصطناعي متخصصة في تصميم صفحات الهبوط الإعلانية 9:16 وبناء مواقع التجارة الإلكترونية.',
    sections: [
      {
        heading: 'رسالتنا',
        body: 'تمكين رواد التجارة الإلكترونية والمسوقين في العالم العربي والفرنكوفوني من إنتاج مواد إعلانية احترافية عالية الإقناع دون الحاجة لبرامج تصميم معقدة أو تكاليف استوديو مرتفعة.',
      },
      {
        heading: 'تقنية موجهة للتحويل',
        body: 'تم تطوير LANDGO ليركز على العناصر التي تصنع المبيعات فعلياً: وضوح المنتج، إبراز العرض الترويجي، ملاءمة الألوان لكل فئة، وسهولة القراءة على شاشات الهواتف.',
      },
    ],
  },
  contact: {
    title: 'تواصل معنا',
    subtitle: 'هل لديك استفسار حول المنصة، الشراكات، أو الدعم التقني؟ راسلنا مباشرة.',
    sections: [],
  },
  privacy: {
    title: 'سياسة الخصوصية',
    subtitle: 'توضح هذه السياسة كيفية جمع البيانات وحمايتها في منصة LANDGO.',
    sections: [
      {
        heading: 'البيانات التي نعالجها',
        body: 'نعالج بيانات الحساب الأساسية (الاسم والبريد الإلكتروني) عبر نظام مصادقة Supabase المحمي، بالإضافة إلى معلومات المنتجات والصور التي ترفعها طوعاً لغرض توليد التصاميم وحفظها في حسابك.',
      },
      {
        heading: 'حماية البيانات والوصول',
        body: 'يتم تطبيق سياسات أمان على مستوى الصفوف (Row Level Security) بحيث لا يستطيع أي مستخدم الوصول إلى تصاميم أو مواقع مستخدم آخر. ولا نبيع بياناتك لأطراف ثالثة.',
      },
      {
        heading: 'ملفات الإعلانات والكوكيز',
        body: 'عند تفعيل Google AdSense، قد تستخدم جوجل ملفات تعريف الارتباط لعرض إعلانات ملاءمة على الصفحات المعلوماتية والمقالات، مع استثناء شاشات التوليد والتحميل.',
      },
    ],
  },
  terms: {
    title: 'الشروط والأحكام',
    subtitle: 'القواعد المنظمة لاستخدام منصة LANDGO وأدوات الذكاء الاصطناعي.',
    sections: [
      {
        heading: 'حقوق الاستخدام التجاري',
        body: 'يمتلك المستخدم كامل حقوق استخدام التصاميم والمواقع التي يقوم بتوليدها لمنتجاته القانونية في حملاته الإعلانية ومتاجره الإلكترونية.',
      },
      {
        heading: 'الاستخدام المسؤول',
        body: 'يُمنع استخدام المنصة لإنشاء إعلانات مضللة، أو منتجات مخالفة للقانون، أو انتهاك حقوق العلامات التجارية للغير.',
      },
    ],
  },
  cookies: {
    title: 'سياسة ملفات تعريف الارتباط (Cookies)',
    subtitle: 'كيفية استخدام ملفات تعريف الارتباط لتحسين تجربتك وحفظ اللغة والجلسة.',
    sections: [
      {
        heading: 'ملفات ضرورية للوظائف الأساسية',
        body: 'نستخدم التخزين المحلي وملفات الجلسة لحفظ اختيار اللغة (العربية أو الفرنسية) والحفاظ على حالة تسجيل الدخول بأمان.',
      },
      {
        heading: 'ملفات القياس والإعلانات',
        body: 'عند تفعيل Google AdSense من لوحة الإدارة، قد تُستخدم ملفات تعريف الارتباط وفق سياسات الخصوصية المعتمدة من Google.',
      },
    ],
  },
};

const CONTENT_FR: Record<
  EducationalPageProps['page'],
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  'how-it-works': {
    title: 'Comment fonctionne LANDGO',
    subtitle: 'D’une simple photo produit à une landing page publicitaire 9:16 complète ou un site web prêt à l’emploi.',
    sections: [
      {
        heading: '01. Importez votre photo produit et vos arguments',
        body: 'Chargez une photo nette (PNG, JPG ou WebP), indiquez le nom, les bénéfices, le prix initial, le prix promo, le pays et la langue souhaitée (Arabe, Darija marocaine ou Français).',
      },
      {
        heading: '02. Analyse visuelle et direction artistique IA',
        body: 'Notre moteur analyse les couleurs et la forme du packaging pour générer un titre percutant, structurer les bénéfices et adapter la palette à votre catégorie produit.',
      },
      {
        heading: '03. Obtenez une image verticale 9:16 unifiée',
        body: 'Vous recevez une image publicitaire unique au format exact 1080×1920 PNG prête à être intégrée dans vos fiches produits ou campagnes sociales.',
      },
    ],
  },
  guide: {
    title: 'Guide utilisateur LANDGO',
    subtitle: 'Bonnes pratiques pour obtenir des visuels publicitaires à forte conversion.',
    sections: [
      {
        heading: 'Préparer la photo produit',
        body: 'Privilégiez un éclairage naturel doux et un cadrage complet du packaging sans reflets excessifs ni bords coupés.',
      },
      {
        heading: 'Rédiger des bénéfices clairs',
        body: 'Listez 3 à 4 avantages concrets, affichez un écart de prix attractif et précisez vos conditions de livraison.',
      },
      {
        heading: 'Exploiter le Créateur de Sites Web IA',
        body: 'Pour un site multi-sections, décrivez votre activité dans le Créateur Web, ajustez le HTML/CSS en direct et sauvegardez le projet dans votre compte.',
      },
    ],
  },
  faq: {
    title: 'Foire aux questions (FAQ)',
    subtitle: 'Tout savoir sur la génération d’images 9:16, les langues et les comptes cloud.',
    sections: [
      {
        heading: 'Le générateur 9:16 produit-il une image unique ou du HTML ?',
        body: 'Le générateur de landing pages produit systématiquement UNE image verticale complète au format 9:16 téléchargeable en PNG. Le Créateur Web dédié permet quant à lui de bâtir des sites HTML/CSS.',
      },
      {
        heading: 'Quelles langues sont supportées ?',
        body: 'LANDGO prend en charge l’Arabe standard, la Darija marocaine et le Français.',
      },
      {
        heading: 'Mes créations sont-elles sauvegardées ?',
        body: 'Oui, chaque utilisateur connecté via Supabase peut sauvegarder ses visuels 9:16 et ses projets web avec isolation stricte des données (RLS).',
      },
    ],
  },
  about: {
    title: 'À propos de LANDGO',
    subtitle: 'Studio IA dédié à la création de landing pages publicitaires 9:16 et de sites e-commerce.',
    sections: [
      {
        heading: 'Notre mission',
        body: 'Permettre aux e-commerçants et marques d’obtenir des visuels publicitaires de niveau studio en quelques minutes, sans compétences graphiques complexes.',
      },
      {
        heading: 'Conçu pour la performance mobile',
        body: 'Chaque composition met l’accent sur la lisibilité sur smartphone, la préservation du produit réel et la clarté de l’offre.',
      },
    ],
  },
  contact: {
    title: 'Contactez-nous',
    subtitle: 'Une question technique, un besoin spécifique ou un partenariat ? Écrivez-nous.',
    sections: [],
  },
  privacy: {
    title: 'Politique de confidentialité',
    subtitle: 'Engagement de transparence et de protection de vos données sur LANDGO.',
    sections: [
      {
        heading: 'Données collectées',
        body: 'Nous traitons vos informations de compte (nom, e-mail) via Supabase Auth ainsi que les visuels et projets enregistrés volontairement dans votre espace.',
      },
      {
        heading: 'Sécurité et contrôle d’accès',
        body: 'Les politiques Row Level Security (RLS) garantissent que chaque utilisateur accède uniquement à ses propres données.',
      },
    ],
  },
  terms: {
    title: 'Conditions d’utilisation',
    subtitle: 'Conditions régissant l’utilisation des outils de génération LANDGO.',
    sections: [
      {
        heading: 'Exploitation commerciale',
        body: 'Vous conservez le droit d’exploiter librement les visuels 9:16 et sites générés pour promouvoir vos produits licites.',
      },
      {
        heading: 'Usage conforme',
        body: 'Il est interdit d’utiliser le service pour des publicités trompeuses ou en violation des droits de propriété intellectuelle.',
      },
    ],
  },
  cookies: {
    title: 'Politique relative aux cookies',
    subtitle: 'Gestion des préférences de langue, de session et d’affichage publicitaire.',
    sections: [
      {
        heading: 'Cookies essentiels',
        body: 'Utilisés pour mémoriser la langue active (AR/FR) et sécuriser votre session utilisateur.',
      },
      {
        heading: 'Publicité Google AdSense',
        body: 'Lorsqu’AdSense est activé par l’administrateur sur les pages éditoriales et de blog, des cookies conformes aux règles Google peuvent être utilisés.',
      },
    ],
  },
};

export function EducationalPage({ lang, page, settings }: EducationalPageProps) {
  const data = lang === 'ar' ? CONTENT_AR[page] : CONTENT_FR[page];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setSent(false);
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to send message.');
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : 'Error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-slate-900">{data.title}</h1>
        <p className="mt-2 text-base text-slate-600">{data.subtitle}</p>
      </div>

      <AdSenseSlot settings={settings} placement="educational" />

      {page === 'contact' ? (
        <form
          onSubmit={handleContactSubmit}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          {sent && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'تم استلام رسالتك بنجاح! سنرد عليك في أقرب وقت.'
                  : 'Votre message a bien été envoyé ! Nous vous répondrons rapidement.'}
              </span>
            </div>
          )}
          {err && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === 'ar' ? 'البريد الإلكتروني' : 'Adresse e-mail'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              {lang === 'ar' ? 'الموضوع' : 'Objet'}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              {lang === 'ar' ? 'الرسالة' : 'Message'}
            </label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {sending
              ? '...'
              : lang === 'ar'
                ? 'إرسال الرسالة'
                : 'Envoyer le message'}
          </button>
        </form>
      ) : (
        <div className="mt-8 space-y-6">
          {data.sections.map((sec) => (
            <section key={sec.heading} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{sec.body}</p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
