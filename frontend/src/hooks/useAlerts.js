/**
 * Alerts Hook
 * Manages alert data and actions
 */
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/alerts");
      setAlerts(response.data.data.alerts);
      setUnreadCount(response.data.data.unreadCount);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (alertId) => {
    try {
      await api.patch(`/alerts/${alertId}/read`);
      setAlerts((prev) =>
        prev.map((a) => (a._id === alertId ? { ...a, isRead: true } : a)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark alert as read:", err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch("/alerts/read-all");
      setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refetch: fetchAlerts,
  };
}
