import { OpenAI } from "openai";
import { ShopifyStoreData } from "./shopifyAnalyzer";

interface CROOpportunity {
  id: string;
  title: string;
  area: string;
  description: string;
  impact: "high" | "medium" | "low";
  confidence: number;
  effort: "low" | "medium" | "high";
  priority_score: number;
  experiment_brief?: string;
  current_state: string;
  recommendation: string;
  expected_lift?: string;
}

interface CRORecommendations {
  opportunities: CROOpportunity[];
  summary: string;
  competitorInsight?: string;
}

let openaiInstance: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set");
    }
    openaiInstance = new OpenAI({ apiKey });
  }
  return openaiInstance;
}

async function generateCROAnalysis(storeData: ShopifyStoreData): Promise<CROOpportunity[]> {
  const prompt = `
You are a world-class e-commerce conversion rate optimization (CRO) expert. Analyze the following Shopify store data and generate 5-8 HIGH-IMPACT, SPECIFIC CRO opportunities.

STORE DATA:
- Store: ${storeData.storeName}
- URL: ${storeData.url}
- Products: ${storeData.products.count} products, avg price $${storeData.products.averagePrice}
- Sample products: ${storeData.products.sampleProducts.join(", ")}
- Collections: ${storeData.collections.join(", ")}
- PDP Features: Reviews=${storeData.pdpFeatures.hasReviews}, Variants=${storeData.pdpFeatures.hasVariants}, Related=${storeData.pdpFeatures.hasRelatedProducts}, Urgency=${storeData.pdpFeatures.hasUrgency}
- Cart Features: Discounts=${storeData.cartFeatures.hasDiscount}, Shipping=${storeData.cartFeatures.hasShipping}, Guest=${storeData.cartFeatures.hasGuest}
- Merchandising: Hero=${storeData.merchandising.hasHeroImage}, Testimonials=${storeData.merchandising.hasTestimonials}, Social Proof=${storeData.merchandising.hasSocialProof}

IMPORTANT: 
- Base recommendations on REAL gaps in the store data provided
- Each opportunity must be SPECIFIC and ACTIONABLE
- Include realistic expected lift percentages based on industry benchmarks
- Rate confidence based on how common this issue is (0-100)
- Score priority as: (impact_multiplier * confidence) - (effort_points) where high=3pts, medium=2pts, low=1pt

Return ONLY a JSON array with exactly this structure for each opportunity:
[
  {
    "id": "opp_1",
    "title": "Specific, action-oriented title",
    "area": "PDPs|Collections|Cart|Merchandising|Performance",
    "description": "One sentence describing the issue",
    "impact": "high|medium|low",
    "confidence": 85,
    "effort": "low|medium|high",
    "priority_score": 8.5,
    "current_state": "What the store is currently doing (or not doing)",
    "recommendation": "Specific implementation detail or change",
    "expected_lift": "X-Y% increase in conversion rate or AOV",
    "experiment_brief": "Quick A/B test setup: Control vs Treatment"
  }
]

Generate the JSON array now:
`;

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const content = response.choices[0]?.message?.content || "[]";
    
    // Extract JSON from response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("No JSON found in response:", content);
      return generateDefaultOpportunities(storeData);
    }

    const opportunities = JSON.parse(jsonMatch[0]) as CROOpportunity[];
    return opportunities.slice(0, 8); // Limit to 8 opportunities
  } catch (error) {
    console.error("LLM generation error:", error);
    return generateDefaultOpportunities(storeData);
  }
}

async function generateSummary(
  storeData: ShopifyStoreData,
  opportunities: CROOpportunity[]
): Promise<string> {
  const topOpportunities = opportunities.slice(0, 3);

  const prompt = `
Based on the analysis of a Shopify store "${storeData.storeName}" with the following top CRO opportunities:

${topOpportunities.map((o) => `- ${o.title}: ${o.description} (Impact: ${o.impact})`).join("\n")}

Write a 2-3 sentence executive summary of the key CRO opportunities for this store. Focus on quick wins and high-impact changes.
`;

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 150,
    });

    return response.choices[0]?.message?.content || "CRO audit complete.";
  } catch (error) {
    console.error("Summary generation error:", error);
    return "CRO audit analysis completed.";
  }
}

async function generateCompetitorInsight(
  storeData: ShopifyStoreData,
  competitorData: ShopifyStoreData | null
): Promise<string | undefined> {
  if (!competitorData) return undefined;

  const prompt = `
Compare two e-commerce stores and provide a brief insight on how the first store can compete better:

STORE 1: ${storeData.storeName}
- Collections: ${storeData.collections.slice(0, 5).join(", ")}
- Has reviews: ${storeData.pdpFeatures.hasReviews}
- Has urgency messaging: ${storeData.pdpFeatures.hasUrgency}
- Guest checkout: ${storeData.cartFeatures.hasGuest}

STORE 2 (Competitor): ${competitorData.storeName}
- Collections: ${competitorData.collections.slice(0, 5).join(", ")}
- Has reviews: ${competitorData.pdpFeatures.hasReviews}
- Has urgency messaging: ${competitorData.pdpFeatures.hasUrgency}
- Guest checkout: ${competitorData.cartFeatures.hasGuest}

Provide 1-2 specific competitive advantages or gaps (max 100 words).
`;

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 100,
    });

    return response.choices[0]?.message?.content || undefined;
  } catch (error) {
    console.error("Competitor insight error:", error);
    return undefined;
  }
}

export async function generateCRORecommendations(
  storeData: ShopifyStoreData,
  competitorData: ShopifyStoreData | null
): Promise<CRORecommendations> {
  // Generate opportunities
  const opportunities = await generateCROAnalysis(storeData);

  // Generate summary
  const summary = await generateSummary(storeData, opportunities);

  // Generate competitor insight if available
  let competitorInsight: string | undefined;
  if (competitorData) {
    competitorInsight = await generateCompetitorInsight(storeData, competitorData);
  }

  return {
    opportunities,
    summary,
    competitorInsight,
  };
}

// Fallback opportunities if LLM fails
function generateDefaultOpportunities(storeData: ShopifyStoreData): CROOpportunity[] {
  const hasGuest = storeData.cartFeatures.hasGuest;
  const hasReviews = storeData.pdpFeatures.hasReviews;
  const hasUrgency = storeData.pdpFeatures.hasUrgency;

  return [
    {
      id: "opp_1",
      title: "Implement Guest Checkout",
      area: "Cart",
      description: "Remove account creation requirement at checkout",
      impact: "high",
      confidence: 92,
      effort: "medium",
      priority_score: 8.6,
      current_state: `${
        hasGuest ? "Guest checkout is available" : "Customers must create an account"
      } during checkout`,
      recommendation:
        "Implement a true guest checkout flow that skips account creation. Only require email for confirmation.",
      expected_lift: "2-4% conversion rate increase",
      experiment_brief:
        "Control: Current checkout flow | Treatment: Guest checkout enabled for all customers",
    },
    {
      id: "opp_2",
      title: "Add Product Reviews & Ratings",
      area: "PDPs",
      description: `Leverage social proof with customer reviews`,
      impact: "high",
      confidence: 88,
      effort: "low",
      priority_score: 8.4,
      current_state: `${
        hasReviews ? "Product reviews are displayed" : "No customer reviews visible"
      }`,
      recommendation:
        "Integrate a review platform (Trustpilot, Judge.me) to collect and display authentic customer reviews on PDPs",
      expected_lift: "3-5% increase in AOV and 1-2% conversion lift",
      experiment_brief:
        "Control: Products without reviews | Treatment: Products with aggregated ratings and reviews",
    },
    {
      id: "opp_3",
      title: "Add Urgency Messaging",
      area: "PDPs",
      description: `Use scarcity/urgency signals to drive conversions`,
      impact: "medium",
      confidence: 78,
      effort: "low",
      priority_score: 7.2,
      current_state: `${
        hasUrgency ? "Urgency messaging is present" : "No urgency signals on product pages"
      }`,
      recommendation:
        'Add real-time urgency signals: "Only 3 left in stock", "5 people viewing this now", "Free shipping ends in 2 hours"',
      expected_lift: "1-3% conversion rate increase",
      experiment_brief:
        "Control: Standard PDP | Treatment: PDP with urgency and scarcity messaging",
    },
    {
      id: "opp_4",
      title: "Optimize Product Images & Video",
      area: "PDPs",
      description: "Improve visual product representation with multiple angles",
      impact: "medium",
      confidence: 82,
      effort: "medium",
      priority_score: 7.4,
      current_state:
        "Basic product images displayed without video or 360 views",
      recommendation:
        "Add 360-degree product views, video demonstrations, and lifestyle images. Include zoom functionality.",
      expected_lift: "1-2% conversion lift and 15% reduction in returns",
      experiment_brief:
        "Control: Standard images | Treatment: Enhanced visual product experience with video",
    },
    {
      id: "opp_5",
      title: "Implement Exit-Intent Popup",
      area: "Merchandising",
      description: "Capture abandoning visitors with targeted offers",
      impact: "medium",
      confidence: 75,
      effort: "low",
      priority_score: 6.8,
      current_state: "No exit-intent engagement mechanism",
      recommendation:
        "Show a targeted exit-intent popup offering 10-15% discount or free shipping when users move to close tab",
      expected_lift: "1-2% cart recovery rate increase",
      experiment_brief:
        "Control: No exit popup | Treatment: Exit-intent popup with discount offer",
    },
    {
      id: "opp_6",
      title: "Optimize Shipping Costs Display",
      area: "Cart",
      description: "Show shipping costs earlier to reduce checkout abandonment",
      impact: "medium",
      confidence: 85,
      effort: "low",
      priority_score: 7.6,
      current_state: `${
        storeData.cartFeatures.hasShipping
          ? "Shipping costs calculated at checkout"
          : "No shipping information visible before checkout"
      }`,
      recommendation:
        "Display shipping cost during product browsing or at cart preview to set expectations early",
      expected_lift: "0.5-1% reduction in cart abandonment",
      experiment_brief:
        "Control: Shipping shown only at checkout | Treatment: Shipping shown at cart",
    },
    {
      id: "opp_7",
      title: "Build Product Recommendation Engine",
      area: "Collections",
      description: "Increase AOV with personalized product recommendations",
      impact: "high",
      confidence: 80,
      effort: "high",
      priority_score: 7.2,
      current_state: "Limited product recommendations or none",
      recommendation:
        "Implement AI-powered recommendations: frequently bought together, you might also like, similar items",
      expected_lift: "5-15% increase in AOV",
      experiment_brief:
        "Control: No recommendations | Treatment: Personalized product recommendations shown",
    },
    {
      id: "opp_8",
      title: "Improve Mobile Checkout Experience",
      area: "Cart",
      description: "Reduce friction in mobile checkout flow",
      impact: "high",
      confidence: 88,
      effort: "medium",
      priority_score: 8.2,
      current_state: "Standard mobile checkout layout",
      recommendation:
        "One-page checkout on mobile, auto-fill forms, mobile payment options (Apple Pay, Google Pay)",
      expected_lift: "3-8% improvement in mobile conversion rate",
      experiment_brief:
        "Control: Current mobile checkout | Treatment: Optimized one-page mobile checkout",
    },
  ];
}
