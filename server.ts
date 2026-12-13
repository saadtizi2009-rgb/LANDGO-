import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  getSupabaseConfig,
  getSupabaseAnonClient,
  getSupabaseAdminClient,
  requireAuth,
  requireAdmin,
  type AuthenticatedRequest,
} from './server/supabase.ts';
import { SEED_BLOG_POSTS, DEFAULT_SITE_SETTINGS } from './server/seed-data.ts';
import { generateVerticalLandingPageImage, generateWebsiteWithAI } from './server/gemini.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Validate payload sizes cleanly (allows product photo base64 up to 15MB)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Allowed MIME types for uploaded product images
const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

// -----------------------------------------------------------------------------
// HEALTH & PUBLIC CONFIG
// -----------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LANDGO' });
});

app.get('/api/public-config', async (_req, res) => {
  const supaCfg = getSupabaseConfig();
  let siteSettings = { ...DEFAULT_SITE_SETTINGS };

  if (supaCfg.isConfigured) {
    try {
      const client = getSupabaseAnonClient();
      if (client) {
        const { data } = await client
          .from('site_settings')
          .select('adsense_publisher_id, adsense_enabled, adsense_slots, ai_default_language, ai_image_quality')
          .eq('id', 'global')
          .maybeSingle();
        if (data) {
          siteSettings = {
            adsense_publisher_id: data.adsense_publisher_id || '',
            adsense_enabled: Boolean(data.adsense_enabled),
            adsense_slots: data.adsense_slots || DEFAULT_SITE_SETTINGS.adsense_slots,
            ai_default_language: data.ai_default_language || 'ar',
            ai_image_quality: data.ai_image_quality || 'high',
          };
        }
      }
    } catch (err) {
      console.warn('Could not read site_settings from Supabase:', err);
    }
  }

  res.json({
    supabaseConfigured: supaCfg.isConfigured,
    supabaseUrl: supaCfg.isConfigured ? supaCfg.url : '',
    supabaseAnonKey: supaCfg.isConfigured ? supaCfg.anonKey : '',
    settings: siteSettings,
  });
});

// -----------------------------------------------------------------------------
// SEO: ROBOTS.TXT & SITEMAP.XML
// -----------------------------------------------------------------------------
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', async (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const staticPaths = [
    '',
    '/generator',
    '/website-builder',
    '/gallery',
    '/blog',
    '/how-it-works',
    '/guide',
    '/faq',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/cookies',
  ];

  let posts = SEED_BLOG_POSTS.filter((p) => p.status === 'published');
  const supa = getSupabaseAnonClient();
  if (supa) {
    const { data } = await supa
      .from('blog_posts')
      .select('slug, published_at')
      .eq('status', 'published');
    if (data && data.length > 0) {
      posts = data.map((d) => ({
        ...SEED_BLOG_POSTS[0],
        slug: d.slug,
        published_at: d.published_at || new Date().toISOString(),
      }));
    }
  }

  const urls = [
    ...staticPaths.map(
      (p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq><priority>${p === '' ? '1.0' : '0.8'}</priority></url>`,
    ),
    ...posts.map(
      (post) =>
        `  <url><loc>${baseUrl}/blog/${encodeURIComponent(post.slug)}</loc><lastmod>${new Date(post.published_at).toISOString().split('T')[0]}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`,
    ),
  ].join('\n');

  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});

// -----------------------------------------------------------------------------
// PUBLIC BLOG & CONTACT ROUTES
// -----------------------------------------------------------------------------
app.get('/api/blog', async (_req, res) => {
  const supa = getSupabaseAnonClient();
  if (supa) {
    try {
      const { data, error } = await supa
        .from('blog_posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      if (!error && data && data.length > 0) {
        res.json({ posts: data, source: 'supabase' });
        return;
      }
    } catch (err) {
      console.warn('Blog Supabase fetch fallback:', err);
    }
  }
  res.json({ posts: SEED_BLOG_POSTS.filter((p) => p.status === 'published'), source: 'editorial' });
});

app.get('/api/blog/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const supa = getSupabaseAnonClient();
  if (supa) {
    try {
      const { data } = await supa
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();
      if (data) {
        res.json({ post: data });
        return;
      }
    } catch (err) {
      console.warn('Single blog fetch error:', err);
    }
  }
  const found = SEED_BLOG_POSTS.find((p) => p.slug === slug && p.status === 'published');
  if (!found) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json({ post: found });
});

app.post('/api/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();

  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: 'All fields are required.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const supa = getSupabaseAnonClient();
  if (supa) {
    try {
      await supa.from('contact_messages').insert({ name, email, subject, message });
    } catch (err) {
      console.warn('Contact message Supabase insert warning:', err);
    }
  }

  res.json({ ok: true, message: 'Message received successfully.' });
});

// -----------------------------------------------------------------------------
// AI GENERATION ENDPOINTS (SERVER-SIDE GEMINI API)
// -----------------------------------------------------------------------------
app.post('/api/generate-landing-image', async (req, res) => {
  try {
    const body = req.body || {};
    const productName = String(body.productName || '').trim();
    const productDescription = String(body.productDescription || '').trim();
    const productBenefits = String(body.productBenefits || '').trim();
    const category = String(body.category || 'Beauty').trim();
    const originalPrice = String(body.originalPrice || '').trim();
    const promotionalPrice = String(body.promotionalPrice || '').trim();
    const specialOffer = String(body.specialOffer || '').trim();
    const targetAudience = String(body.targetAudience || '').trim();
    const designLanguage = String(body.designLanguage || 'Arabic').trim();
    const country = String(body.country || '').trim();
    const additionalInstructions = String(body.additionalInstructions || '').trim();
    const testimonials = String(body.testimonials || '').trim();
    const productImageBase64 = String(body.productImageBase64 || '').trim();
    const productImageMimeType = String(body.productImageMimeType || '').trim();

    if (!productName || !productDescription || !promotionalPrice) {
      res.status(400).json({
        error: 'Product name, description, and promotional price are required.',
      });
      return;
    }

    if (!productImageBase64 || !ALLOWED_IMAGE_MIME.has(productImageMimeType)) {
      res.status(400).json({
        error: 'Please upload a valid PNG, JPG, or WebP product photo.',
      });
      return;
    }

    const result = await generateVerticalLandingPageImage({
      productName,
      productDescription,
      productBenefits: productBenefits || productDescription,
      category: category as 'Beauty' | 'Supplements' | 'Electronics' | 'Fashion' | 'Fitness' | 'Home',
      originalPrice,
      promotionalPrice,
      specialOffer,
      targetAudience,
      designLanguage: designLanguage as 'Arabic' | 'Moroccan Darija' | 'French',
      country,
      additionalInstructions,
      testimonials,
      productImageBase64,
      productImageMimeType,
    });

    res.json(result);
  } catch (err: unknown) {
    console.error('Landing page image generation error:', err);
    const msg = err instanceof Error ? err.message : 'Image generation failed.';
    const status = msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')
      ? 429
      : msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY')
        ? 403
        : 500;
    res.status(status).json({ error: msg });
  }
});

app.post('/api/generate-website', async (req, res) => {
  try {
    const description = String(req.body?.description || '').trim();
    const businessName = String(req.body?.businessName || '').trim();
    const category = String(req.body?.category || 'E-commerce').trim();
    const language = (String(req.body?.language || 'ar').trim() as 'ar' | 'fr' | 'darija');
    const accentStyle = String(req.body?.accentStyle || '').trim();

    if (!description || !businessName) {
      res.status(400).json({ error: 'Business name and website description are required.' });
      return;
    }

    const website = await generateWebsiteWithAI({
      description,
      businessName,
      category,
      language,
      accentStyle,
    });

    res.json({ website });
  } catch (err: unknown) {
    console.error('AI Website Builder error:', err);
    const msg = err instanceof Error ? err.message : 'Website generation failed.';
    res.status(500).json({ error: msg });
  }
});

// -----------------------------------------------------------------------------
// AUTHENTICATED USER ROUTES (SUPABASE RLS ENFORCED)
// -----------------------------------------------------------------------------
app.get('/api/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  res.json({ user: req.authUser });
});

app.put('/api/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const fullName = String(req.body?.full_name || '').trim().slice(0, 120);
    const avatarUrl = String(req.body?.avatar_url || '').trim().slice(0, 500);
    if (!fullName) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }

    const { data, error } = await req.supabase!
      .from('profiles')
      .update({ full_name: fullName, avatar_url: avatarUrl, updated_at: new Date().toISOString() })
      .eq('id', req.authUser!.id)
      .select('id, full_name, email, avatar_url, role')
      .single();

    if (error) throw error;
    res.json({ user: data });
  } catch (err: unknown) {
    console.error('Profile update failed:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// 9:16 Landing Page Designs History
app.get('/api/user/designs', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { data, error } = await req.supabase!
      .from('generated_designs')
      .select('*')
      .eq('user_id', req.authUser!.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ designs: data || [] });
  } catch (err) {
    console.error('Fetch designs error:', err);
    res.status(500).json({ error: 'Failed to fetch saved designs.' });
  }
});

app.post('/api/user/designs', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const product_name = String(req.body?.product_name || '').trim();
    const category = String(req.body?.category || 'Beauty').trim();
    const language = String(req.body?.language || 'Arabic').trim();
    const country = String(req.body?.country || '').trim();
    const image_data_url = String(req.body?.image_data_url || '').trim();
    const product_meta = req.body?.product_meta || {};

    if (!product_name || !image_data_url.startsWith('data:image/')) {
      res.status(400).json({ error: 'Valid product name and generated image are required.' });
      return;
    }

    const { data, error } = await req.supabase!
      .from('generated_designs')
      .insert({
        user_id: req.authUser!.id,
        product_name,
        category,
        language,
        country,
        image_data_url,
        product_meta,
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ design: data });
  } catch (err) {
    console.error('Save design error:', err);
    res.status(500).json({ error: 'Failed to save design to history.' });
  }
});

app.delete('/api/user/designs/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { error } = await req.supabase!
      .from('generated_designs')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.authUser!.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete design error:', err);
    res.status(500).json({ error: 'Failed to delete design.' });
  }
});

// Websites & Generated Pages (AI Website Builder)
app.get('/api/user/websites', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { data: websites, error } = await req.supabase!
      .from('websites')
      .select('*')
      .eq('user_id', req.authUser!.id)
      .order('updated_at', { ascending: false });
    if (error) throw error;

    const { data: pages } = await req.supabase!
      .from('generated_pages')
      .select('*')
      .eq('user_id', req.authUser!.id)
      .order('updated_at', { ascending: false });

    res.json({ websites: websites || [], pages: pages || [] });
  } catch (err) {
    console.error('Fetch websites error:', err);
    res.status(500).json({ error: 'Failed to load saved websites.' });
  }
});

app.post('/api/user/websites', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const website_content = req.body?.website_content || {};
    const pageTitle = String(req.body?.title || name).trim();
    const slug = String(req.body?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'home').trim();
    const html_content = String(req.body?.html_content || '').trim();
    const css_content = String(req.body?.css_content || '').trim();

    if (!name || !html_content) {
      res.status(400).json({ error: 'Website name and HTML content are required.' });
      return;
    }

    const { data: website, error: wErr } = await req.supabase!
      .from('websites')
      .insert({
        user_id: req.authUser!.id,
        name,
        description,
        website_content,
      })
      .select()
      .single();

    if (wErr) throw wErr;

    const { data: page, error: pErr } = await req.supabase!
      .from('generated_pages')
      .insert({
        user_id: req.authUser!.id,
        website_id: website.id,
        title: pageTitle,
        slug,
        html_content,
        css_content,
      })
      .select()
      .single();

    if (pErr) throw pErr;
    res.status(201).json({ website, page });
  } catch (err) {
    console.error('Save website error:', err);
    res.status(500).json({ error: 'Failed to save website project.' });
  }
});

app.put('/api/user/pages/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const title = String(req.body?.title || '').trim();
    const slug = String(req.body?.slug || '').trim();
    const html_content = String(req.body?.html_content || '');
    const css_content = String(req.body?.css_content || '');

    if (!title || !html_content) {
      res.status(400).json({ error: 'Page title and HTML content are required.' });
      return;
    }

    const { data, error } = await req.supabase!
      .from('generated_pages')
      .update({
        title,
        slug: slug || 'page',
        html_content,
        css_content,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('user_id', req.authUser!.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ page: data });
  } catch (err) {
    console.error('Update page error:', err);
    res.status(500).json({ error: 'Failed to update page.' });
  }
});

app.delete('/api/user/websites/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { error } = await req.supabase!
      .from('websites')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.authUser!.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete website error:', err);
    res.status(500).json({ error: 'Failed to delete website.' });
  }
});

// -----------------------------------------------------------------------------
// ADMIN ROUTES (STRICT ROLE-BASED AUTHORIZATION)
// -----------------------------------------------------------------------------
app.get('/api/admin/overview', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const client = getSupabaseAdminClient() || req.supabase!;
    const [profilesRes, designsRes, websitesRes, blogRes] = await Promise.all([
      client.from('profiles').select('id, full_name, email, role, created_at', { count: 'exact' }).order('created_at', { ascending: false }).limit(20),
      client.from('generated_designs').select('id, product_name, category, language, created_at', { count: 'exact' }).order('created_at', { ascending: false }).limit(10),
      client.from('websites').select('id, name, created_at', { count: 'exact' }).order('created_at', { ascending: false }).limit(10),
      client.from('blog_posts').select('id, title, title_fr, slug, category, status, language, published_at, created_at', { count: 'exact' }).order('created_at', { ascending: false }),
    ]);

    res.json({
      stats: {
        totalUsers: profilesRes.count ?? profilesRes.data?.length ?? 0,
        totalDesigns: designsRes.count ?? designsRes.data?.length ?? 0,
        totalWebsites: websitesRes.count ?? websitesRes.data?.length ?? 0,
        totalPosts: blogRes.count ?? blogRes.data?.length ?? 0,
      },
      users: profilesRes.data || [],
      recentDesigns: designsRes.data || [],
      recentWebsites: websitesRes.data || [],
      posts: blogRes.data || [],
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

app.patch('/api/admin/users/:id/role', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const role = req.body?.role === 'admin' ? 'admin' : 'user';
    const client = getSupabaseAdminClient() || req.supabase!;
    const { data, error } = await client
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('id, full_name, email, role')
      .single();
    if (error) throw error;
    res.json({ user: data });
  } catch (err) {
    console.error('Update user role error:', err);
    res.status(500).json({ error: 'Failed to update user role.' });
  }
});

app.get('/api/admin/blog', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const client = getSupabaseAdminClient() || req.supabase!;
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ posts: data || [] });
  } catch (err) {
    console.error('Admin fetch blog error:', err);
    res.status(500).json({ error: 'Failed to fetch blog posts.' });
  }
});

app.post('/api/admin/blog', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const title = String(req.body?.title || '').trim();
    const title_fr = String(req.body?.title_fr || '').trim();
    const slug = String(req.body?.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const content = String(req.body?.content || '').trim();
    const content_fr = String(req.body?.content_fr || '').trim();
    const excerpt = String(req.body?.excerpt || '').trim();
    const excerpt_fr = String(req.body?.excerpt_fr || '').trim();
    const category = String(req.body?.category || 'E-commerce').trim();
    const featured_image = String(req.body?.featured_image || '/src/assets/images/blog_ecommerce_hero_1797167121538.jpg').trim();
    const language = req.body?.language === 'fr' ? 'fr' : 'ar';
    const seo_title = String(req.body?.seo_title || title).trim();
    const meta_description = String(req.body?.meta_description || excerpt).trim();
    const status = req.body?.status === 'published' ? 'published' : 'draft';

    if (!title || !slug || !content) {
      res.status(400).json({ error: 'Title, slug, and article content are required.' });
      return;
    }

    const client = getSupabaseAdminClient() || req.supabase!;
    const { data, error } = await client
      .from('blog_posts')
      .insert({
        title,
        title_fr,
        slug,
        content,
        content_fr,
        excerpt,
        excerpt_fr,
        category,
        featured_image,
        language,
        seo_title,
        meta_description,
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ post: data });
  } catch (err) {
    console.error('Admin create blog error:', err);
    res.status(500).json({ error: 'Failed to create blog post.' });
  }
});

app.put('/api/admin/blog/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const status = req.body?.status === 'published' ? 'published' : 'draft';
    const client = getSupabaseAdminClient() || req.supabase!;
    const { data, error } = await client
      .from('blog_posts')
      .update({
        title: String(req.body?.title || '').trim(),
        title_fr: String(req.body?.title_fr || '').trim(),
        content: String(req.body?.content || '').trim(),
        content_fr: String(req.body?.content_fr || '').trim(),
        excerpt: String(req.body?.excerpt || '').trim(),
        excerpt_fr: String(req.body?.excerpt_fr || '').trim(),
        category: String(req.body?.category || 'E-commerce').trim(),
        featured_image: String(req.body?.featured_image || '').trim(),
        language: req.body?.language === 'fr' ? 'fr' : 'ar',
        seo_title: String(req.body?.seo_title || '').trim(),
        meta_description: String(req.body?.meta_description || '').trim(),
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
      })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json({ post: data });
  } catch (err) {
    console.error('Admin update blog error:', err);
    res.status(500).json({ error: 'Failed to update blog post.' });
  }
});

app.delete('/api/admin/blog/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const client = getSupabaseAdminClient() || req.supabase!;
    const { error } = await client.from('blog_posts').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    console.error('Admin delete blog error:', err);
    res.status(500).json({ error: 'Failed to delete blog post.' });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const adsense_publisher_id = String(req.body?.adsense_publisher_id || '').trim();
    const adsense_enabled = Boolean(req.body?.adsense_enabled);
    const adsense_slots = req.body?.adsense_slots || DEFAULT_SITE_SETTINGS.adsense_slots;
    const ai_default_language = String(req.body?.ai_default_language || 'ar');
    const ai_image_quality = String(req.body?.ai_image_quality || 'high');

    const client = getSupabaseAdminClient() || req.supabase!;
    const { data, error } = await client
      .from('site_settings')
      .upsert(
        {
          id: 'global',
          adsense_publisher_id,
          adsense_enabled,
          adsense_slots,
          ai_default_language,
          ai_image_quality,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )
      .select()
      .single();

    if (error) throw error;
    res.json({ settings: data });
  } catch (err) {
    console.error('Admin update settings error:', err);
    res.status(500).json({ error: 'Failed to update site settings.' });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// -----------------------------------------------------------------------------
// VITE MIDDLEWARE (DEV) OR STATIC DIST SERVING (PROD)
// -----------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LANDGO server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
