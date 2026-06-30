import { NextRequest, NextResponse } from "next/server";
import { analyzeShopifyStore } from "@/lib/shopifyAnalyzer";
import { generateCRORecommendations } from "@/lib/llmService";

export async function POST(request: NextRequest) {
  try {
    const { storeUrl, competitorUrl } = await request.json();

    if (!storeUrl) {
      return NextResponse.json(
        { error: "Store URL is required" },
        { status: 400 }
      );
    }

    // Analyze the store
    const storeData = await analyzeShopifyStore(storeUrl);

    // Analyze competitor if provided
    let competitorData = null;
    if (competitorUrl) {
      competitorData = await analyzeShopifyStore(competitorUrl);
    }

    // Generate CRO recommendations using LLM
    const recommendations = await generateCRORecommendations(
      storeData,
      competitorData
    );

    return NextResponse.json({
      storeUrl,
      opportunities: recommendations.opportunities,
      summary: recommendations.summary,
      competitorInsight: recommendations.competitorInsight,
      analysisTimestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Analysis failed",
      },
      { status: 500 }
    );
  }
}
