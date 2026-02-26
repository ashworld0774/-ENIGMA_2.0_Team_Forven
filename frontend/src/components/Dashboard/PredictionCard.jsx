/**
 * Prediction Card Component
 * Shows tomorrow's AI-predicted lung impact score
 */
import React from "react";
import { FiCpu, FiTrendingUp, FiTrendingDown, FiMinus } from "react-icons/fi";
import RiskBadge from "./RiskBadge";

const trendIcons = {
  improving: {
    icon: FiTrendingDown,
    color: "text-green-500",
    label: "Improving",
  },
  worsening: { icon: FiTrendingUp, color: "text-red-500", label: "Worsening" },
  stable: { icon: FiMinus, color: "text-gray-500", label: "Stable" },
  insufficient_data: {
    icon: FiMinus,
    color: "text-gray-400",
    label: "Need more data",
  },
};

export default function PredictionCard({ prediction }) {
  if (!prediction) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <FiCpu className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">AI Prediction</h3>
            <p className="text-xs text-gray-400">Tomorrow's forecast</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
          Loading prediction...
        </div>
      </div>
    );
  }

  const trend = trendIcons[prediction.trend] || trendIcons.stable;
  const TrendIcon = trend.icon;
  const confidencePercent = Math.round((prediction.confidence || 0.5) * 100);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <FiCpu className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">AI Prediction</h3>
            <p className="text-xs text-gray-400">Tomorrow's forecast</p>
          </div>
        </div>
        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full font-medium">
          🤖 ML Powered
        </span>
      </div>

      {/* Predicted Score */}
      <div className="text-center mb-4">
        <div className="text-4xl font-bold text-indigo-600 mb-2">
          {prediction.predicted_score?.toFixed(0) ?? "--"}
          <span className="text-lg text-gray-400">/100</span>
        </div>
        <RiskBadge
          level={prediction.risk_level}
          size="small"
          showDescription={false}
        />
      </div>

      {/* Details */}
      <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">
        {/* Trend */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Trend</span>
          <div
            className={`flex items-center gap-1 text-xs font-medium ${trend.color}`}
          >
            <TrendIcon className="w-3.5 h-3.5" />
            {trend.label}
          </div>
        </div>

        {/* Confidence */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Confidence</span>
          <div className="flex items-center gap-2">
            <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-gray-600">
              {confidencePercent}%
            </span>
          </div>
        </div>

        {/* Predicted PM2.5 */}
        {prediction.predicted_pm25 && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Expected PM2.5</span>
            <span className="text-xs font-medium text-gray-600">
              {prediction.predicted_pm25.toFixed(1)} µg/m³
            </span>
          </div>
        )}

        {/* Method */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Method</span>
          <span className="text-xs text-gray-500 capitalize">
            {prediction.method?.replace(/_/g, " ") || "ML Model"}
          </span>
        </div>
      </div>
    </div>
  );
}
