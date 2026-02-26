/**
 * Alert History Component
 * Full alert list with actions
 */
import React from "react";
import {
  FiAlertTriangle,
  FiAlertOctagon,
  FiInfo,
  FiCheck,
  FiCheckCircle,
} from "react-icons/fi";

const severityConfig = {
  info: {
    icon: FiInfo,
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
  },
  warning: {
    icon: FiAlertTriangle,
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
  },
  danger: {
    icon: FiAlertOctagon,
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
  },
};

export default function AlertHistory({
  alerts,
  onMarkRead,
  onMarkAllRead,
  loading,
}) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-gray-200"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded w-full"></div>
                <div className="h-3 bg-gray-100 rounded w-1/4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!alerts || alerts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
        <FiCheckCircle className="w-12 h-12 text-green-300 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-600 mb-1">All Clear!</h3>
        <p className="text-sm text-gray-400">
          No alerts at the moment. Keep monitoring your health!
        </p>
      </div>
    );
  }

  const unreadAlerts = alerts.filter((a) => !a.isRead);

  return (
    <div>
      {/* Header with mark all action */}
      {unreadAlerts.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            {unreadAlerts.length} unread alert
            {unreadAlerts.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={onMarkAllRead}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            <FiCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>
      )}

      {/* Alert List */}
      <div className="space-y-3">
        {alerts.map((alert) => {
          const config = severityConfig[alert.severity] || severityConfig.info;
          const Icon = config.icon;

          return (
            <div
              key={alert._id}
              className={`bg-white rounded-xl border ${
                alert.isRead
                  ? "border-gray-100 opacity-75"
                  : `${config.border} shadow-sm`
              } p-4 transition-all hover:shadow-md`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className={`w-5 h-5 ${config.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4
                      className={`text-sm font-semibold ${alert.isRead ? "text-gray-500" : "text-gray-800"}`}
                    >
                      {alert.title}
                    </h4>
                    {!alert.isRead && (
                      <button
                        onClick={() => onMarkRead(alert._id)}
                        className="text-xs text-primary-500 hover:text-primary-600 font-medium flex-shrink-0 mt-0.5"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-gray-400">
                      {new Date(alert.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.text} font-medium capitalize`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-xs text-gray-400 capitalize">
                      {alert.type?.replace(/_/g, " ").toLowerCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
