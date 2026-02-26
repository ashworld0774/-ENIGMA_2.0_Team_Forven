/**
 * Stats Grid Component
 * Displays key metrics in a grid layout
 */
import React from "react";
import { FiTrendingUp, FiClock, FiMap, FiThermometer } from "react-icons/fi";

export default function StatsGrid({ data, user }) {
  const stats = [
    {
      label: "Current AQI",
      value: data?.current?.aqi?.value || "--",
      icon: FiThermometer,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "PM2.5 Level",
      value: data?.current?.aqi?.pm25?.toFixed(1) || "--",
      suffix: "µg/m³",
      icon: FiTrendingUp,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Outdoor Hours",
      value: user?.dailyOutdoorHours || "--",
      suffix: "hrs/day",
      icon: FiClock,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      label: "Location",
      value: data?.current?.aqi?.city || user?.location?.city || "--",
      icon: FiMap,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={idx}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow animate-slide-up"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}
              >
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-gray-800">
                  {stat.value}
                  {stat.suffix && (
                    <span className="text-xs text-gray-400 ml-1">
                      {stat.suffix}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
