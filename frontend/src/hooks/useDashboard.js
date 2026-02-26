/**
 * Dashboard Hook
 * Manages dashboard data fetching and state
 */
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export function useDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/scores/dashboard");
      setDashboardData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load dashboard data");
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPrediction = useCallback(async () => {
    try {
      const response = await api.get("/predictions/tomorrow");
      setPrediction(response.data.data);
    } catch (err) {
      console.error("Prediction fetch error:", err);
      // Don't set error for prediction failures
    }
  }, []);

  const refreshAqi = useCallback(async () => {
    try {
      setRefreshing(true);
      await api.post("/aqi/refresh");
      await fetchDashboard();
    } catch (err) {
      console.error("AQI refresh error:", err);
    } finally {
      setRefreshing(false);
    }
  }, [fetchDashboard]);

  useEffect(() => {
    fetchDashboard();
    fetchPrediction();
  }, [fetchDashboard, fetchPrediction]);

  return {
    dashboardData,
    prediction,
    loading,
    error,
    refreshing,
    refreshAqi,
    refetch: fetchDashboard,
  };
}
