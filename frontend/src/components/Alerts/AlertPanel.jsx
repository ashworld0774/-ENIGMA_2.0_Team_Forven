/**
 * Alert Panel Component
 * Compact alert display for dashboard
 */
import React from "react";
import { Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiAlertOctagon,
  FiInfo,
  FiChevronRight,
} from "react-icons/fi";

const severityConfig = {
  info: {
    icon: FiInfo,
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  warning: {
    icon: FiAlertTriangle,
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  danger: {
    icon: FiAlertOctagon,
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    dot: "bg-red-500",
  },
};

export default function AlertPanel({ alerts, unreadCount }) {
  const recentAlerts = (alerts || []).slice(0, 4);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-700">Recent Alerts</h3>
          {unreadCount > 0 && (
            <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-semibold">
              {unreadCount} new
            </span>
          )}
        </div>
        <Link
          to="/alerts"
          className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
        >
          View All <FiChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {recentAlerts.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <FiInfo className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No alerts yet</p>
          <p className="text-xs mt-1">
            Alerts will appear based on your health data
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentAlerts.map((alert) => {
            const config =
              severityConfig[alert.severity] || severityConfig.info;
            const Icon = config.icon;

            return (
              <div
                key={alert._id}
                className={`flex items-start gap-3 p-3 rounded-xl ${config.bg} border ${config.border} ${
                  !alert.isRead ? "ring-1 ring-offset-1 ring-primary-200" : ""
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${config.text} mt-0.5 flex-shrink-0`}
                />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold ${config.text}`}>
                    {alert.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                    {alert.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(alert.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                {!alert.isRead && (
                  <span
                    className={`w-2 h-2 rounded-full ${config.dot} flex-shrink-0 mt-1`}
                  ></span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
