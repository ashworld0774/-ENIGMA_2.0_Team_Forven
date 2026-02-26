/**
 * Alerts Page
 * Full alert management view
 */
import React from "react";
import { useAlerts } from "../hooks/useAlerts";
import AlertHistory from "../components/Alerts/AlertHistory";
import { FiBell } from "react-icons/fi";

export default function AlertsPage() {
  const { alerts, unreadCount, loading, markAsRead, markAllAsRead } =
    useAlerts();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
            <FiBell className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Health Alerts</h1>
            <p className="text-sm text-gray-500">
              Stay informed about your lung health risks
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <span className="bg-red-50 text-red-600 text-sm px-3 py-1 rounded-full font-semibold">
            {unreadCount} unread
          </span>
        )}
      </div>

      {/* Alert History */}
      <AlertHistory
        alerts={alerts}
        onMarkRead={markAsRead}
        onMarkAllRead={markAllAsRead}
        loading={loading}
      />
    </div>
  );
}
