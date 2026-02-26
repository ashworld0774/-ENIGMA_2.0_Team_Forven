/**
 * Comparison Chart Component
 * AQI vs Lung Impact Score side-by-side comparison
 */
import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

export default function ComparisonChart({ scoreHistory, aqiHistory }) {
  if (
    (!scoreHistory || scoreHistory.length === 0) &&
    (!aqiHistory || aqiHistory.length === 0)
  ) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          AQI vs Lung Score
        </h3>
        <div className="flex items-center justify-center h-48 text-gray-400">
          No data available for comparison
        </div>
      </div>
    );
  }

  // Align data by date
  const dateMap = new Map();

  (scoreHistory || []).forEach((s) => {
    const dateKey = new Date(s.date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!dateMap.has(dateKey)) dateMap.set(dateKey, {});
    dateMap.get(dateKey).score = s.score;
  });

  (aqiHistory || []).forEach((a) => {
    const dateKey = new Date(a.date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!dateMap.has(dateKey)) dateMap.set(dateKey, {});
    dateMap.get(dateKey).aqi = a.aqi;
    dateMap.get(dateKey).pm25 = a.pm25;
  });

  const sortedDates = Array.from(dateMap.keys()).slice(-7);

  const data = {
    labels: sortedDates,
    datasets: [
      {
        label: "AQI",
        data: sortedDates.map((d) => dateMap.get(d)?.aqi || 0),
        backgroundColor: "rgba(99, 102, 241, 0.7)",
        borderColor: "rgba(99, 102, 241, 1)",
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 20,
      },
      {
        label: "Lung Score",
        data: sortedDates.map((d) => dateMap.get(d)?.score || 0),
        backgroundColor: "rgba(239, 68, 68, 0.7)",
        borderColor: "rgba(239, 68, 68, 1)",
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 20,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          font: { size: 11 },
          color: "#6b7280",
        },
      },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          font: { size: 11 },
          color: "#9ca3af",
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 10 },
          color: "#9ca3af",
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        AQI vs Lung Impact Score
      </h3>
      <div className="h-64">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
