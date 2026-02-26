/**
 * Risk Level Badge Component
 * Visual indicator for risk level
 */
import React from "react";
import { FiShield, FiAlertTriangle, FiAlertOctagon } from "react-icons/fi";

const riskConfig = {
  Low: {
    icon: FiShield,
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    label: "Low Risk",
    description: "Your lungs are in good condition",
  },
  Moderate: {
    icon: FiAlertTriangle,
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    label: "Moderate Risk",
    description: "Take precautions outdoors",
  },
  High: {
    icon: FiAlertOctagon,
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    label: "High Risk",
    description: "Limit outdoor exposure",
  },
};

export default function RiskBadge({
  level,
  showDescription = true,
  size = "default",
}) {
  const config = riskConfig[level] || riskConfig.Low;
  const Icon = config.icon;

  if (size === "small") {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} border ${config.border}`}
      >
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-center gap-1 px-4 py-2 rounded-xl ${config.bg} border ${config.border}`}
    >
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${config.text}`} />
        <span className={`text-sm font-bold ${config.text}`}>
          {config.label}
        </span>
      </div>
      {showDescription && (
        <p className={`text-xs ${config.text} opacity-75`}>
          {config.description}
        </p>
      )}
    </div>
  );
}
