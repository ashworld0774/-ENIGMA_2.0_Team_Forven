/**
 * Dashboard Page
 * Main dashboard with all widgets
 */
import React from "react";
import { useDashboard } from "../hooks/useDashboard";
import { useAuth } from "../hooks/useAuth";
import StatsGrid from "../components/Dashboard/StatsGrid";
import AqiCard from "../components/Dashboard/AqiCard";
import LungScoreCard from "../components/Dashboard/LungScoreCard";
import PredictionCard from "../components/Dashboard/PredictionCard";
import ScoreLineChart from "../components/Dashboard/ScoreLineChart";
import ComparisonChart from "../components/Dashboard/ComparisonChart";
import AlertPanel from "../components/Alerts/AlertPanel";

export default function DashboardPage() {
  const { user } = useAuth();
  const { dashboardData, prediction, loading, error, refreshing, refreshAqi } =
    useDashboard();

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-72 bg-gray-200 rounded-2xl"></div>
          <div className="h-72 bg-gray-200 rounded-2xl"></div>
          <div className="h-72 bg-gray-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Failed to Load Dashboard
          </h2>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const data = dashboardData;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm">
            Here's your personalized lung health overview for today.
          </p>
        </div>
        <div className="text-sm text-gray-400">
          Last updated:{" "}
          {new Date().toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <StatsGrid data={data} user={user} />

      {/* Main Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AQI Card */}
        <AqiCard
          aqi={data?.current?.aqi?.value}
          pm25={data?.current?.aqi?.pm25}
          pm10={data?.current?.aqi?.pm10}
          no2={data?.current?.aqi?.no2}
          city={data?.current?.aqi?.city}
          onRefresh={refreshAqi}
          refreshing={refreshing}
        />

        {/* Lung Score Card */}
        <LungScoreCard
          score={data?.current?.score}
          riskLevel={data?.current?.riskLevel}
          breakdown={data?.current?.breakdown}
        />

        {/* Prediction Card */}
        <PredictionCard prediction={prediction} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScoreLineChart scoreHistory={data?.scoreHistory} />
        <ComparisonChart
          scoreHistory={data?.scoreHistory}
          aqiHistory={data?.aqiHistory}
        />
      </div>

      {/* Alerts Section */}
      <AlertPanel
        alerts={data?.alerts?.recent}
        unreadCount={data?.alerts?.unreadCount}
      />
    </div>
  );
}
