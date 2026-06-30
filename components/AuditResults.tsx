"use client";

import { useState } from "react";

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

interface AuditResultsProps {
  result: {
    storeUrl: string;
    opportunities: CROOpportunity[];
    summary: string;
    competitorInsight?: string;
    analysisTimestamp: string;
  };
}

export default function AuditResults({ result }: AuditResultsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getBadgeClass = (level: string) => {
    switch (level) {
      case "high":
        return "badge-high";
      case "medium":
        return "badge-medium";
      case "low":
        return "badge-low";
      default:
        return "badge-low";
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case "low":
        return "text-green-700";
      case "medium":
        return "text-yellow-700";
      case "high":
        return "text-red-700";
      default:
        return "text-gray-700";
    }
  };

  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify(result, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cro-audit-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Header Summary */}
      <div className="card bg-gradient-to-br from-blue-600/10 to-purple-600/10 border-2 border-blue-400/30">
        <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
          <div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              ✨ CRO Audit Results
            </h2>
            <p className="text-gray-600 text-sm font-semibold flex items-center gap-2">
              <span>🏪</span> {result.storeUrl}
            </p>
          </div>
          <button
            onClick={handleDownloadJSON}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 text-sm font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
          >
            📥 Export JSON
          </button>
        </div>

        <p className="text-gray-700 mb-6 leading-relaxed font-medium">{result.summary}</p>

        {result.competitorInsight && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-5 border-2 border-purple-200/50 mt-6">
            <p className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
              <span>📊</span> Competitor Insight
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">{result.competitorInsight}</p>
          </div>
        )}

        <p className="text-xs text-gray-600 mt-6 font-semibold flex items-center gap-2">
          <span>⏱️</span> Analysis completed: {new Date(result.analysisTimestamp).toLocaleString()}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card hover-lift text-center bg-gradient-to-br from-blue-50 to-blue-100/50">
          <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
            {result.opportunities.length}
          </div>
          <p className="text-sm font-bold text-gray-700">Opportunities Found</p>
        </div>
        <div className="card hover-lift text-center bg-gradient-to-br from-red-50 to-red-100/50">
          <div className="text-4xl font-bold bg-gradient-to-r from-red-600 to-red-700 bg-clip-text text-transparent mb-2">
            {result.opportunities.filter((o) => o.impact === "high").length}
          </div>
          <p className="text-sm font-bold text-gray-700">High Impact</p>
        </div>
        <div className="card hover-lift text-center bg-gradient-to-br from-green-50 to-green-100/50">
          <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-2">
            {(
              result.opportunities.reduce((sum, o) => sum + o.priority_score, 0) /
              result.opportunities.length
            ).toFixed(1)}
          </div>
          <p className="text-sm font-bold text-gray-700">Avg Priority Score</p>
        </div>
      </div>

      {/* Opportunities List */}
      <div>
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>🎯</span> Prioritized Opportunities <span className="text-sm text-blue-300">({result.opportunities.length})</span>
        </h3>

        <div className="space-y-4">
          {result.opportunities.map((opp, idx) => (
            <div
              key={opp.id}
              className={`card cursor-pointer hover-lift border-2 transition-all ${
                expandedId === opp.id
                  ? "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-400"
                  : "border-gray-300/50 hover:border-blue-400"
              }`}
              onClick={() => setExpandedId(expandedId === opp.id ? null : opp.id)}
            >
              {/* Header Row */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <span className="text-2xl font-black text-blue-600/30">#{idx + 1}</span>
                    <h4 className="text-lg font-bold text-gray-800">{opp.title}</h4>
                    <span className="text-xs px-3 py-1 bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-800 rounded-full font-bold">
                      {opp.area}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{opp.description}</p>
                </div>

                {/* Score Badge */}
                <div className="ml-4 text-right">
                  <div className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {opp.priority_score.toFixed(1)}
                  </div>
                  <p className="text-xs font-bold text-gray-600">Priority</p>
                </div>
              </div>

              {/* Metrics Row */}
              <div className="flex gap-3 mt-4 pt-4 border-t border-gray-300/50 flex-wrap">
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Impact</p>
                  <span className={getBadgeClass(opp.impact)}>
                    {opp.impact.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Confidence</p>
                  <span className="inline-block px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full text-xs font-bold shadow-md">
                    {opp.confidence}%
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Effort</p>
                  <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold shadow-md text-white ${
                    opp.effort === "low"
                      ? "bg-gradient-to-r from-green-500 to-green-600"
                      : opp.effort === "medium"
                      ? "bg-gradient-to-r from-yellow-500 to-yellow-600"
                      : "bg-gradient-to-r from-red-500 to-red-600"
                  }`}>
                    {opp.effort.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Expanded Content */}
              {expandedId === opp.id && (
                <div className="mt-6 pt-6 border-t border-gray-300/50 space-y-5 animate-slideIn">
                  <div>
                    <h5 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <span>📋</span> Current State
                    </h5>
                    <p className="text-sm text-gray-700 bg-white/70 p-4 rounded-xl border border-gray-200">
                      {opp.current_state}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <span>💡</span> Recommendation
                    </h5>
                    <p className="text-sm text-gray-700 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
                      {opp.recommendation}
                    </p>
                  </div>

                  {opp.expected_lift && (
                    <div>
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span>🎯</span> Expected Lift
                      </h5>
                      <p className="text-sm text-green-800 bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-300 font-semibold">
                        {opp.expected_lift}
                      </p>
                    </div>
                  )}

                  {opp.experiment_brief && (
                    <div>
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span>🧪</span> Experiment Brief
                      </h5>
                      <p className="text-sm text-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border-2 border-blue-300 font-semibold">
                        {opp.experiment_brief}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Click to expand hint */}
              {expandedId !== opp.id && (
                <p className="text-xs text-gray-500 mt-3 font-semibold">👆 Click to see full details</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
