// Type definitions for CRO recommendations

export type ImpactLevel = "high" | "medium" | "low";
export type EffortLevel = "low" | "medium" | "high";
export type OpportunityArea = "PDPs" | "Collections" | "Cart" | "Merchandising" | "Performance";

export interface CROOpportunity {
  id: string;
  title: string;
  area: OpportunityArea;
  description: string;
  impact: ImpactLevel;
  confidence: number; // 0-100
  effort: EffortLevel;
  priority_score: number;
  current_state: string;
  recommendation: string;
  expected_lift?: string;
  experiment_brief?: string;
}

export interface AuditResult {
  storeUrl: string;
  opportunities: CROOpportunity[];
  summary: string;
  competitorInsight?: string;
  analysisTimestamp: string;
}

export interface ShopifyStoreData {
  url: string;
  storeName: string;
  products: {
    count: number;
    averagePrice: number;
    categories: string[];
    sampleProducts: string[];
  };
  collections: string[];
  pdpFeatures: {
    hasReviews: boolean;
    hasVariants: boolean;
    hasRelatedProducts: boolean;
    hasUrgency: boolean;
    callToActions: string[];
  };
  cartFeatures: {
    hasDiscount: boolean;
    hasShipping: boolean;
    hasGuest: boolean;
  };
  merchandising: {
    hasHeroImage: boolean;
    hasTestimonials: boolean;
    hasSocialProof: boolean;
    ctas: string[];
  };
  performance: {
    title: string;
    description: string;
  };
}
