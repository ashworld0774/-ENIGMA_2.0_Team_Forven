/**
 * AQI Card Component
 * Displays current Air Quality Index with visual indicators
 */
import React from "react";
import { FiWind, FiRefreshCw } from "react-icons/fi";

function getAqiLevel(aqi) {
  if (aqi <= 50)
    return {
      label: "Good",
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
    };
  if (aqi <= 100)
    return {
      label: "Moderate",
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    };
  if (aqi <= 150)
    return {
      label: "Unhealthy (Sensitive)",
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-orange-200",
    };
  if (aqi <= 200)
    return {
      label: "Unhealthy",
      color: "text-red-500",
      bg: "bg-red-50",
      border: "border-red-200",
    };
  if (aqi <= 300)
    return {
      label: "Very Unhealthy",
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-200",
    };
  return {
    label: "Hazardous",
    color: "text-red-800",
    bg: "bg-red-100",
    border: "border-red-300",
  };
}

export default function AqiCard({
  aqi,
  pm25,
  pm10,
  no2,
  city,
  onRefresh,
  refreshing,
}) {
  const level = getAqiLevel(aqi || 0);

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border ${level.border} p-6 hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-10 h-10 rounded-xl ${level.bg} flex items-center justify-center`}
          >
            <FiWind className={`w-5 h-5 ${level.color}`} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">
              Air Quality Index
            </h3>
            <p className="text-xs text-gray-400">{city || "Your Location"}</p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <FiRefreshCw
            className={`w-4 h-4 text-gray-400 ${refreshing ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* AQI Value */}
      <div className="text-center mb-4">
        <div className={`text-5xl font-bold ${level.color} mb-1`}>
          {aqi || "--"}
        </div>
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${level.bg} ${level.color}`}
        >
          {level.label}
        </span>
      </div>

      {/* Pollutant Values */}
      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-1">PM2.5</p>
          <p className="text-sm font-bold text-gray-700">
            {pm25?.toFixed(1) || "--"}
          </p>
          <p className="text-xs text-gray-400">µg/m³</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-1">PM10</p>
          <p className="text-sm font-bold text-gray-700">
            {pm10?.toFixed(1) || "--"}
          </p>
          <p className="text-xs text-gray-400">µg/m³</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-1">NO₂</p>
          <p className="text-sm font-bold text-gray-700">
            {no2?.toFixed(1) || "--"}
          </p>
          <p className="text-xs text-gray-400">µg/m³</p>
        </div>
      </div>
    </div>
  );
}
