import React from "react";
import { Sparkles, Shirt, Map, Compass, Loader2, Info } from "lucide-react";
import { SmartInsights } from "../types";

interface SmartRecommendationsProps {
  insights: SmartInsights | null;
  isLoading: boolean;
  city: string;
}

export default function SmartRecommendations({ insights, isLoading, city }: SmartRecommendationsProps) {
  if (isLoading) {
    return (
      <div
        id="recommendations-loading-skeleton"
        className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6 animate-pulse"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-slate-200 rounded-full animate-pulse" />
            <div className="h-4 bg-slate-200 rounded-md w-44" />
          </div>
          <div className="h-5 bg-slate-200 rounded-full w-24" />
        </div>

        {/* Skeleton Box */}
        <div className="h-14 bg-slate-100 rounded-2xl w-full" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-50 rounded-2xl p-5 space-y-3 border border-slate-200">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-slate-200 rounded-lg" />
                <div className="h-4 bg-slate-200 rounded-md w-24" />
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 rounded-md w-full" />
                <div className="h-3 bg-slate-200 rounded-md w-5/6" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!insights) return null;

  const isAI = insights.isAI ?? false;

  return (
    <div
      id="recommendations-container"
      className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col relative overflow-hidden transition-all duration-300"
    >
      {/* Header section with Intelligence engine badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center space-x-3 text-slate-800">
          <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center shrink-0 border border-amber-100">
            <Sparkles className={`w-4 h-4 ${isAI ? "animate-pulse" : ""}`} />
          </div>
          <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs font-mono">
            Intelligence Tip
          </h3>
        </div>

        {/* Engine status badge */}
        <div className="flex items-center">
          {isAI ? (
            <span
              id="ai-engine-status-badge"
              className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase rounded-full tracking-wider"
            >
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping mr-1" />
              <span>Gemini Active</span>
            </span>
          ) : (
            <span
              id="fallback-engine-status-badge"
              className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-100 border border-slate-200 text-slate-500 text-[10px] font-bold uppercase rounded-full tracking-wider"
            >
              <Info className="w-3 h-3" />
              <span>Local Engine</span>
            </span>
          )}
        </div>
      </div>

      {/* Primary General Summary Card */}
      <div className="mt-5 animate-in fade-in duration-300" id="primary-recommendation-summary">
        <p className="text-slate-600 text-sm leading-relaxed">
          {insights.summary}
        </p>
      </div>

      {/* 3 Grid Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6" id="recommendations-category-grid">
        {/* Clothing Box */}
        <div
          id="rec-box-clothing"
          className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition-all duration-200 flex flex-col space-y-3"
        >
          <div className="flex items-center space-x-2.5">
            <div className="bg-rose-50 text-rose-600 p-2 rounded-xl border border-rose-100/50 shrink-0">
              <Shirt className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-sans">
              Clothing Suggestion
            </h4>
          </div>
          <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-sans flex-1">
            {insights.clothing}
          </p>
        </div>

        {/* Travel Box */}
        <div
          id="rec-box-travel"
          className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition-all duration-200 flex flex-col space-y-3"
        >
          <div className="flex items-center space-x-2.5">
            <div className="bg-blue-50 text-blue-600 p-2 rounded-xl border border-blue-100/50 shrink-0">
              <Map className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-sans">
              Travel & Commuting
            </h4>
          </div>
          <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-sans flex-1">
            {insights.travel}
          </p>
        </div>

        {/* Activities Box */}
        <div
          id="rec-box-activities"
          className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition-all duration-200 flex flex-col space-y-3"
        >
          <div className="flex items-center space-x-2.5">
            <div className="bg-teal-50 text-teal-600 p-2 rounded-xl border border-teal-100/50 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-sans">
              Suitability
            </h4>
          </div>
          <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-sans flex-1">
            {insights.activities}
          </p>
        </div>
      </div>
    </div>
  );
}
