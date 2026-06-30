"use client";

import { useState } from "react";
import CROAuditForm from "@/components/CROAuditForm";
import AuditResults from "@/components/AuditResults";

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

interface AuditResult {
  storeUrl: string;
  opportunities: CROOpportunity[];
  summary: string;
  competitorInsight?: string;
  analysisTimestamp: string;
}

export default function Home() {
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuditSubmit = async (storeUrl: string, competitorUrl?: string) => {
    setLoading(true);
    setError(null);

    try {
        // Use demo endpoint if OPENAI_API_KEY is not set (for testing)
        const endpoint = process.env.OPENAI_API_KEY ? "/api/analyze-store" : "/api/demo";
      
        const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeUrl, competitorUrl }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      setAuditResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Audit error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 px-4 md:py-12 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12 animate-fadeInUp">
          <div className="mb-6">
            <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tight">
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                🚀 Shopify CRO Audit Engine
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 font-semibold leading-relaxed max-w-3xl mx-auto">
              AI-powered conversion rate optimization analysis for your Shopify store
            </p>
          </div>
          <p className="text-gray-400 text-sm font-medium">
            ⚡ Powered by OpenAI • 🏪 Real Store Analysis • 📊 Data-Driven Recommendations
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1 animate-slideIn">
            <CROAuditForm onSubmit={handleAuditSubmit} loading={loading} />
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {error && (
              <div className="bg-gradient-to-r from-red-600 to-red-700 border-2 border-red-500 text-white px-6 py-4 rounded-2xl mb-4 shadow-xl animate-fadeInUp font-semibold flex items-center gap-3">
                <span className="text-2xl">❌</span>
                <div>
                  <p className="font-bold">Error</p>
                  <p className="text-sm text-red-100">{error}</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="card bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-2 border-blue-400/30 text-center py-16">
                <div className="flex justify-center mb-6">
                  <div className="animate-spin">
                    <div className="text-5xl">⚙️</div>
                  </div>
                </div>
                <p className="text-white text-xl font-bold mb-2">Analyzing your store...</p>
                <p className="text-gray-300 font-medium">This may take up to 2 minutes</p>
                <div className="mt-6 flex justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0s" }}></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>
              </div>
            )}

            {auditResult && !loading && (
              <div className="animate-fadeInUp">
                <AuditResults result={auditResult} />
              </div>
            )}

            {!loading && !auditResult && !error && (
              <div className="card bg-gradient-to-br from-slate-700/50 to-slate-800/50 border-2 border-slate-600/50 text-center py-16">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-white text-lg font-bold mb-2">Ready to analyze your store?</p>
                <p className="text-gray-300 font-medium">Enter your Shopify URL and click "Run CRO Audit" to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 pt-8 border-t border-slate-700/50">
          <p className="text-gray-400 text-sm font-medium">
            💡 Tip: Use the demo endpoint (no API key needed) to see realistic analysis results
          </p>
        </div>
      </div>
    </main>
  );
}
