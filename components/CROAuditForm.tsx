"use client";

import { useState } from "react";

interface CROAuditFormProps {
  onSubmit: (storeUrl: string, competitorUrl?: string) => void;
  loading: boolean;
}

export default function CROAuditForm({ onSubmit, loading }: CROAuditFormProps) {
  const [storeUrl, setStoreUrl] = useState("");
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [includeCompetitor, setIncludeCompetitor] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (storeUrl.trim()) {
      onSubmit(storeUrl, includeCompetitor ? competitorUrl : undefined);
    }
  };

  const normalizeUrl = (url: string) => {
    if (!url.includes("://")) {
      return `https://${url}`;
    }
    return url;
  };

  return (
    <div className="card sticky top-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          🔍 Audit Settings
        </h2>
        <p className="text-gray-600 text-sm">Analyze your Shopify store for CRO opportunities</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store URL */}
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2 uppercase tracking-wide">
            Shopify Store URL <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="example.myshopify.com or example.com"
            value={storeUrl}
            onChange={(e) => setStoreUrl(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-3 bg-white/90 border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400 hover:border-blue-400 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {/* Competitor URL Toggle */}
        <div className="flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100">
          <input
            type="checkbox"
            id="includeCompetitor"
            checked={includeCompetitor}
            onChange={(e) => setIncludeCompetitor(e.target.checked)}
            disabled={loading}
            className="w-5 h-5 rounded accent-blue-600 cursor-pointer"
          />
          <label htmlFor="includeCompetitor" className="text-sm font-semibold text-gray-800 cursor-pointer flex-1">
            📊 Compare with competitor
          </label>
        </div>

        {/* Competitor URL (conditional) */}
        {includeCompetitor && (
          <div className="animate-slideIn">
            <label className="block text-sm font-bold text-gray-800 mb-2 uppercase tracking-wide">
              Competitor Store URL
            </label>
            <input
              type="text"
              placeholder="competitor.myshopify.com"
              value={competitorUrl}
              onChange={(e) => setCompetitorUrl(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-3 bg-white/90 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all placeholder-gray-400 hover:border-purple-400 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            <p className="text-xs text-gray-600 mt-2 font-medium">💡 Optional: Analyze competitive gaps and opportunities</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !storeUrl.trim()}
          className="w-full btn-primary mt-8 text-lg font-bold py-4"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⚙️</span> Analyzing...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              🚀 Run CRO Audit
            </span>
          )}
        </button>

        {/* Info Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5 mt-8">
          <p className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span>📋</span> What we analyze:
          </p>
          <ul className="space-y-2">
            <li className="text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="text-blue-600">✓</span> Product catalog & collections
            </li>
            <li className="text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="text-blue-600">✓</span> Product detail pages (PDPs)
            </li>
            <li className="text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="text-blue-600">✓</span> Shopping cart & checkout flow
            </li>
            <li className="text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="text-blue-600">✓</span> Merchandising & CTAs
            </li>
            <li className="text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="text-blue-600">✓</span> Site speed & performance
            </li>
          </ul>
        </div>
      </form>
    </div>
  );
}
