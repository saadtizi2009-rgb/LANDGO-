import { GoogleGenAI, Type } from '@google/genai';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface LandingImagePayload {
  productName: string;
  productDescription: string;
  productBenefits: string;
  category: 'Beauty' | 'Supplements' | 'Electronics' | 'Fashion' | 'Fitness' | 'Home';
  originalPrice: string;
  promotionalPrice: string;
  specialOffer: string;
  targetAudience: string;
  designLanguage: 'Arabic' | 'Moroccan Darija' | 'French';
  country: string;
  additionalInstructions?: string;
  testimonials?: string;
  productImageBase64: string;
  productImageMimeType: string;
}

const CATEGORY_DIRECTION: Record<string, string> = {
  Beauty:
    'Soft pastel blush pink, pearl white, and rose-gold studio aesthetic. Silk textures, delicate water droplets, clean editorial skincare typography, feminine luxury elegance.',
  Supplements:
    'Fresh botanical emerald green, warm cream, and natural travertine stone textures. Organic leaves, clean clinical trust badges, high-vitality wellness composition.',
  Electronics:
    'Sleek obsidian dark slate, metallic anodized aluminum podiums, cool electric indigo and soft sky-blue rim lighting, futuristic high-tech precision.',
  Fashion:
    'Quiet luxury editorial minimalism, warm limestone and ivory tones, refined serif/sans contrast, golden-hour soft shadows, high-fashion boutique composition.',
  Fitness:
    'High-contrast energetic charcoal, crisp electric purple and cobalt accents, dynamic directional lighting, athletic textures, powerful conversion energy.',
  Home:
    'Warm architectural interior lighting, clean off-white and soft slate surfaces, cozy modern lifestyle framing, clear practical benefits layout.',
};

export async function generateVerticalLandingPageImage(payload: LandingImagePayload) {
  const ai = getGeminiClient();

  const categoryStyle = CATEGORY_DIRECTION[payload.category] || CATEGORY_DIRECTION.Beauty;
  const languageDirective =
    payload.designLanguage === 'Arabic'
      ? 'All visible text, headlines, benefits, price tags, delivery info, and CTA button inside the image MUST be written in clean, sharp, readable Modern Standard Arabic (العربية الفصحى) with proper right-to-left Arabic calligraphy/typography.'
      : payload.designLanguage === 'Moroccan Darija'
        ? 'All visible text, headlines, benefits, price tags, delivery info, and CTA button inside the image MUST be written in natural, persuasive Moroccan Darija using clean Arabic script (الدارجة المغربية) tailored for Moroccan e-commerce buyers.'
        : 'All visible text, headlines, benefits, price tags, delivery info, and CTA button inside the image MUST be written in crisp, persuasive French (Français) with clean modern typography.';

  // Step 1: Analyze product packaging & craft structured marketing copy via gemini-4-hydrogen
  let copyPlan = {
    headline: payload.productName,
    subheadline: payload.productDescription.slice(0, 90),
    problemSolution: '',
    benefitsList: payload.productBenefits,
    ctaText:
      payload.designLanguage === 'French'
        ? 'Commander Maintenant'
        : payload.designLanguage === 'Moroccan Darija'
          ? 'طلب دابا مع التوصيل فابور'
          : 'اطلب الآن – الدفع عند الاستلام',
    deliveryNote:
      payload.designLanguage === 'French'
        ? 'Livraison rapide · Paiement à la livraison'
        : 'توصيل سريع لجميع المدن · الدفع عند الاستلام',
    visualNotes: '',
  };

  try {
    const analysisResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: payload.productImageMimeType,
              data: payload.productImageBase64,
            },
          },
          {
            text: `Analyze this product photo and product brief for a 9:16 vertical advertising landing page poster.
Product Name: ${payload.productName}
Category: ${payload.category}
Description: ${payload.productDescription}
Benefits: ${payload.productBenefits}
Original Price: ${payload.originalPrice}
Promo Price: ${payload.promotionalPrice}
Special Offer: ${payload.specialOffer}
Target Audience: ${payload.targetAudience}
Country: ${payload.country}
Language: ${payload.designLanguage}

Return concise, high-converting marketing copy in ${payload.designLanguage} and describe the product packaging colors/details accurately so the image generator preserves the exact product.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
            problemSolution: { type: Type.STRING },
            benefitsList: { type: Type.STRING },
            ctaText: { type: Type.STRING },
            deliveryNote: { type: Type.STRING },
            visualNotes: { type: Type.STRING },
          },
        },
      },
    });

    if (analysisResponse.text) {
      const parsed = JSON.parse(analysisResponse.text);
      copyPlan = { ...copyPlan, ...parsed };
    }
  } catch (err) {
    console.warn('Multimodal copy pre-analysis fallback used:', err);
  }

  // Step 2: Generate ONE complete 9:16 vertical advertising landing page image
  const generationPrompt = `Create ONE complete, ultra-polished, commercial-grade vertical 9:16 advertising landing page poster image for the product shown in the reference photo.

CRITICAL PACKAGING PRESERVATION:
- Preserve the EXACT product packaging, shape, label, and branding from the uploaded reference image (${copyPlan.visualNotes || payload.productName}). Do NOT distort or replace the product.

VISUAL ART DIRECTION (${payload.category}):
- ${categoryStyle}
- Designed as ONE unified, high-resolution vertical 9:16 mobile landing page advertisement (never split into separate images, no browser chrome, no phone mockup frame).

REQUIRED VERTICAL STRUCTURE (TOP TO BOTTOM IN ONE SINGLE 9:16 IMAGE):
1. TOP HERO ZONE: Bold, crisp main headline "${copyPlan.headline}" and concise subheadline "${copyPlan.subheadline}".
2. PRODUCT HERO & LIFESTYLE SHOWCASE: Large, dramatic studio centerpiece featuring the exact product from the reference photo with atmospheric lighting and subtle category lifestyle accents.
3. PROBLEM & SOLUTION + KEY BENEFITS: Clean icon-paired benefit callouts summarizing: ${copyPlan.benefitsList}. ${copyPlan.problemSolution ? `Problem & Solution: ${copyPlan.problemSolution}.` : ''}
4. OFFER & PRICE BANNER: Clear promotional price badge showing "${payload.promotionalPrice}" prominently alongside crossed-out original price "${payload.originalPrice}", plus special offer "${payload.specialOffer}".
${payload.testimonials ? `5. CUSTOMER PROOF: Brief verified buyer quote: "${payload.testimonials}".` : ''}
6. TRUST & CTA FOOTER: Clean delivery/payment strip ("${copyPlan.deliveryNote}" for ${payload.country || 'local market'}) and a high-contrast rounded CTA button reading "${copyPlan.ctaText}".

LANGUAGE & TYPOGRAPHY REQUIREMENT:
- ${languageDirective}
- Crisp, legible typography with strong visual hierarchy and zero garbled characters.
${payload.additionalInstructions ? `- Additional art instructions: ${payload.additionalInstructions}` : ''}`;

  const imageResponse = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: payload.productImageMimeType,
            data: payload.productImageBase64,
          },
        },
        { text: generationPrompt },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: '9:16',
      },
    },
  });

  let base64Result = '';
  let resultMime = 'image/png';
  let modelNotes = '';

  for (const part of imageResponse.candidates?.[0]?.content?.parts ?? []) {
    if ((part as { thought?: boolean }).thought) continue;
    if (part.inlineData?.data) {
      base64Result = part.inlineData.data;
      resultMime = part.inlineData.mimeType || 'image/png';
    } else if (part.text) {
      modelNotes += part.text;
    }
  }

  if (!base64Result) {
    throw new Error('The image generation model did not return an image asset. Please try refining your prompt.');
  }

  return {
    imageDataUrl: `data:${resultMime};base64,${base64Result}`,
    mimeType: resultMime,
    analysis: copyPlan,
    modelNotes,
  };
}

export interface WebsiteBuilderPayload {
  description: string;
  businessName: string;
  category: string;
  language: 'ar' | 'fr' | 'darija';
  accentStyle?: string;
}

export async function generateWebsiteWithAI(payload: WebsiteBuilderPayload) {
  const ai = getGeminiClient();

  const dir = payload.language === 'fr' ? 'ltr' : 'rtl';
  const langLabel =
    payload.language === 'fr'
      ? 'French'
      : payload.language === 'darija'
        ? 'Moroccan Darija (Arabic script)'
        : 'Modern Standard Arabic';

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `You are an expert web architect and UI designer. Generate a complete, modern, responsive, commercial-grade landing website based on this brief:
Business / Project Name: ${payload.businessName}
Category: ${payload.category}
Language: ${langLabel} (HTML dir="${dir}")
Style Preference: ${payload.accentStyle || 'Purple & white SaaS aesthetic with soft blue accents'}
User Description: ${payload.description}

Return clean semantic HTML (body inner markup only, no <html>/<head>/<body> tags) and standalone CSS that renders a complete responsive website with:
1. Clean navigation bar
2. Hero section with strong headline, subcopy, and primary CTA
3. Value proposition & features grid
4. Pricing or product showcase section
5. FAQ or customer trust section
6. Footer

Do NOT use external unverified image URLs like unsplash.com; use sleek CSS gradients, geometric SVG illustrations, or clean typographic cards.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          title: { type: Type.STRING },
          slug: { type: Type.STRING },
          summary: { type: Type.STRING },
          html_content: { type: Type.STRING },
          css_content: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                heading: { type: Type.STRING },
                subheading: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  if (!response.text) {
    throw new Error('Failed to generate website content.');
  }

  return JSON.parse(response.text);
}
