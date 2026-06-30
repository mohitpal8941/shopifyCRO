import { NextRequest, NextResponse } from "next/server";

/**
 * Demo endpoint for testing without OpenAI API key
 * Returns realistic CRO audit data for demo purposes
 */
export async function POST(request: NextRequest) {
  try {
    const { storeUrl } = await request.json();

    const demoResult = {
      storeUrl: storeUrl || "demo.myshopify.com",
      opportunities: [
        {
          id: "opp_1",
          title: "Implement Guest Checkout to Reduce Friction",
          area: "Cart",
          description: "Remove mandatory account creation requirement",
          impact: "high",
          confidence: 92,
          effort: "medium",
          priority_score: 8.6,
          current_state:
            "Customers are required to create an account before checkout, which creates friction for first-time buyers",
          recommendation:
            "Implement a true guest checkout flow that allows customers to purchase with just an email. Make account creation optional and incentivized post-purchase.",
          expected_lift: "2-4% conversion rate increase",
          experiment_brief:
            "Control: Current mandatory account creation | Treatment: Optional guest checkout available for all customers",
        },
        {
          id: "opp_2",
          title: "Add Product Reviews & Star Ratings to PDPs",
          area: "PDPs",
          description: "Display customer reviews and ratings prominently",
          impact: "high",
          confidence: 88,
          effort: "low",
          priority_score: 8.4,
          current_state:
            "Product pages show basic product information but lack any customer reviews or social proof",
          recommendation:
            "Integrate a review platform (Judge.me, Trustpilot) to collect and display authentic customer reviews with star ratings. Prioritize displaying recent, verified purchases.",
          expected_lift: "3-5% increase in average order value and 1-2% conversion lift",
          experiment_brief:
            "Control: Products without reviews section | Treatment: Products with aggregated ratings, review count, and sample reviews displayed",
        },
        {
          id: "opp_3",
          title: "Add Real-Time Urgency & Scarcity Signals",
          area: "PDPs",
          description: "Use urgency messaging to drive purchase intent",
          impact: "medium",
          confidence: 78,
          effort: "low",
          priority_score: 7.2,
          current_state:
            "Product pages show no urgency signals, time-sensitive messaging, or inventory scarcity",
          recommendation:
            'Implement dynamic urgency badges: "Only 3 left in stock", "5 people viewing now", "24-hour flash sale ends in 2 hours". Use real data where available.',
          expected_lift: "1-3% conversion rate increase",
          experiment_brief:
            "Control: Standard PDP with neutral messaging | Treatment: PDP with urgency and scarcity signals",
        },
        {
          id: "opp_4",
          title: "Optimize Product Images with 360° Views & Video",
          area: "PDPs",
          description: "Improve product visualization and confidence",
          impact: "medium",
          confidence: 82,
          effort: "medium",
          priority_score: 7.4,
          current_state:
            "Limited product images (3-4 static photos) with no video, 360-degree views, or zoom functionality",
          recommendation:
            "Add 360-degree product rotator, product demo videos, lifestyle photography, and zoom-on-hover. Include comparison images for sizing.",
          expected_lift: "1-2% conversion lift and 15% reduction in return rates",
          experiment_brief:
            "Control: Standard static images | Treatment: Enhanced visual product experience with 360 views and video",
        },
        {
          id: "opp_5",
          title: "Create Exit-Intent Discount Popup Campaign",
          area: "Merchandising",
          description: "Capture leaving visitors with targeted offers",
          impact: "medium",
          confidence: 75,
          effort: "low",
          priority_score: 6.8,
          current_state:
            "No engagement mechanism exists for visitors who are leaving the store",
          recommendation:
            "Deploy an exit-intent popup that triggers when cursor leaves viewport. Offer 10-15% discount or free shipping with minimal requirements.",
          expected_lift: "1-2% cart recovery rate increase",
          experiment_brief:
            "Control: No exit-intent popup | Treatment: Exit-intent popup with 15% discount and email collection",
        },
        {
          id: "opp_6",
          title: "Transparent Shipping Costs at Cart Preview",
          area: "Cart",
          description:
            "Display shipping estimates before checkout to reduce surprise abandonment",
          impact: "medium",
          confidence: 85,
          effort: "low",
          priority_score: 7.6,
          current_state:
            "Shipping costs are only calculated when users reach the checkout page",
          recommendation:
            "Display estimated shipping cost in cart sidebar (e.g., 'Shipping: $X-Y calculated at checkout'). Offer free shipping threshold highlights.",
          expected_lift: "0.5-1% reduction in cart abandonment",
          experiment_brief:
            "Control: Shipping shown only at checkout | Treatment: Estimated shipping shown in cart with free shipping offer highlighted",
        },
        {
          id: "opp_7",
          title: "Build Personalized Product Recommendation Engine",
          area: "Collections",
          description: "Increase AOV with AI-powered recommendations",
          impact: "high",
          confidence: 80,
          effort: "high",
          priority_score: 7.2,
          current_state:
            "Collections page shows only filtered products; no cross-sell or upsell recommendations",
          recommendation:
            "Implement AI recommendations showing: 'Frequently Bought Together', 'You Might Also Like', 'Similar Items', 'Complete the Look'",
          expected_lift: "5-15% increase in average order value",
          experiment_brief:
            "Control: Current collections layout | Treatment: Collections with personalized recommendation sections and algorithms",
        },
        {
          id: "opp_8",
          title: "Optimize Mobile Checkout with One-Page Flow",
          area: "Cart",
          description: "Reduce mobile cart abandonment with streamlined checkout",
          impact: "high",
          confidence: 88,
          effort: "medium",
          priority_score: 8.2,
          current_state:
            "Mobile checkout spans 4-5 separate pages with each field requiring scroll",
          recommendation:
            "Implement single-page mobile checkout: auto-fill shipping/payment fields, mobile wallets (Apple Pay/Google Pay), one-tap checkout",
          expected_lift: "3-8% improvement in mobile conversion rate",
          experiment_brief:
            "Control: Current multi-page mobile checkout | Treatment: One-page optimized mobile checkout with payment method shortcuts",
        },
      ],
      summary:
        "This store has significant conversion optimization opportunities across PDPs, checkout, and merchandising. Top priority: implement guest checkout and product reviews - both high-impact, low-effort changes that could deliver immediate 2-5% conversion uplift.",
      competitorInsight:
        "Compared to competitors, this store is missing key trust signals (reviews) and urgency mechanisms. Implementing these features alone could close a 3-5% conversion gap.",
      analysisTimestamp: new Date().toISOString(),
    };

    return NextResponse.json(demoResult);
  } catch (error) {
    return NextResponse.json(
      { error: "Demo failed" },
      { status: 500 }
    );
  }
}
