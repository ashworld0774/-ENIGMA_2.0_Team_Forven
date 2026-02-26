/**
 * Lung Impact Score Card
 * Displays the calculated lung health risk score with a visual gauge
 */
import React from "react";
import { FiHeart } from "react-icons/fi";
import RiskBadge from "./RiskBadge";

export default function LungScoreCard({ score, riskLevel, breakdown }) {
  // Calculate gauge rotation (0-180 degrees for 0-100 score)
  const rotation = ((score || 0) / 100) * 180;

  // Color based on risk
  const getScoreColor = () => {
    if (score <= 30) return "#10b981";
    if (score <= 60) return "#f59e0b";
    return "#ef4444";
  };

  const circumference = 2 * Math.PI * 70; // radius = 70
  const strokeOffset =
    circumference - ((score || 0) / 100) * circumference * 0.75; // 270 degree arc

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
          <FiHeart className="w-5 h-5 text-red-500" />
        </div>
        <div>
          <h3 className="text-sm font-medium text-gray-500">
            Lung Impact Score
          </h3>
          <p className="text-xs text-gray-400">Personalized risk assessment</p>
        </div>
      </div>

      {/* Circular Gauge */}
      <div className="flex justify-center mb-4">
        <div className="relative w-44 h-44">
          <svg
            className="w-full h-full transform -rotate-[135deg]"
            viewBox="0 0 160 160"
          >
            {/* Background track */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            />
            {/* Score arc */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={getScoreColor()}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
              strokeDashoffset={strokeOffset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          {/* Score text in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-4xl font-bold transition-colors duration-500"
              style={{ color: getScoreColor() }}
            >
              {score ?? "--"}
            </span>
            <span className="text-xs text-gray-400 mt-1">out of 100</span>
          </div>
        </div>
      </div>

      {/* Risk Badge */}
      <div className="flex justify-center mb-4">
        <RiskBadge level={riskLevel} />
      </div>

      {/* Breakdown */}
      {breakdown && (
        <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center py-2 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">Vulnerability</p>
            <p className="text-sm font-bold text-gray-700">
              {breakdown.vulnerabilityScore?.toFixed(1)}
            </p>
          </div>
          <div className="text-center py-2 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">PM2.5 Used</p>
            <p className="text-sm font-bold text-gray-700">
              {breakdown.pm25Used?.toFixed(1)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
