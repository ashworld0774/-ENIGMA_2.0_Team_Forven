/**
 * Profile Settings Form Component
 */
import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { FiUser, FiMapPin, FiSave, FiHeart, FiClock } from "react-icons/fi";

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    age: user?.age || "",
    weight: user?.weight || "",
    height: user?.height || 170,
    city: user?.location?.city || "",
    dailyOutdoorHours: user?.dailyOutdoorHours || 2,
    smokingStatus: user?.smokingStatus || false,
    asthmaHistory: user?.asthmaHistory || false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put("/users/profile", {
        ...formData,
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        dailyOutdoorHours: parseFloat(formData.dailyOutdoorHours),
      });

      updateUser(response.data.user);
      toast.success("Profile updated successfully! ✅");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Calculate BMI
  const bmi =
    formData.weight && formData.height
      ? (formData.weight / (formData.height / 100) ** 2).toFixed(1)
      : null;

  const getBmiCategory = (bmi) => {
    if (!bmi) return { label: "--", color: "text-gray-400" };
    if (bmi < 18.5) return { label: "Underweight", color: "text-blue-500" };
    if (bmi < 25) return { label: "Normal", color: "text-green-500" };
    if (bmi < 30) return { label: "Overweight", color: "text-orange-500" };
    return { label: "Obese", color: "text-red-500" };
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Profile Settings</h1>
        <p className="text-gray-500 mt-1">
          Update your health profile for more accurate risk assessments
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <FiUser className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-gray-700">
              Personal Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-600 mb-1">
              <FiMapPin className="inline w-4 h-4 mr-1" />
              City
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter your city for AQI tracking"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Health Metrics Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <FiHeart className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-semibold text-gray-700">
              Health Metrics
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Age
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min={1}
                max={120}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                min={20}
                max={300}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                min={100}
                max={250}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                BMI
              </label>
              <div className="px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50">
                <span className={`font-bold ${getBmiCategory(bmi).color}`}>
                  {bmi || "--"}
                </span>
                <span className="text-xs text-gray-400 ml-1">
                  {getBmiCategory(bmi).label}
                </span>
              </div>
            </div>
          </div>

          {/* Outdoor Hours */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-600 mb-1">
              <FiClock className="inline w-4 h-4 mr-1" />
              Daily Outdoor Hours
            </label>
            <input
              type="range"
              name="dailyOutdoorHours"
              value={formData.dailyOutdoorHours}
              onChange={handleChange}
              min={0}
              max={16}
              step={0.5}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>0 hrs</span>
              <span className="text-sm font-bold text-primary-600">
                {formData.dailyOutdoorHours} hours/day
              </span>
              <span>16 hrs</span>
            </div>
          </div>

          {/* Health conditions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-4 border-t border-gray-100">
            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer">
              <div>
                <span className="text-sm font-medium text-gray-700">
                  🚬 Smoking Status
                </span>
                <p className="text-xs text-gray-400">
                  Currently smoking tobacco
                </p>
              </div>
              <div
                className={`w-11 h-6 rounded-full transition-colors ${
                  formData.smokingStatus ? "bg-red-500" : "bg-gray-300"
                }`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    smokingStatus: !prev.smokingStatus,
                  }))
                }
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${
                    formData.smokingStatus ? "translate-x-5" : "translate-x-0.5"
                  } mt-0.5`}
                />
              </div>
            </label>

            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer">
              <div>
                <span className="text-sm font-medium text-gray-700">
                  🫁 Asthma History
                </span>
                <p className="text-xs text-gray-400">Diagnosed with asthma</p>
              </div>
              <div
                className={`w-11 h-6 rounded-full transition-colors ${
                  formData.asthmaHistory ? "bg-red-500" : "bg-gray-300"
                }`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    asthmaHistory: !prev.asthmaHistory,
                  }))
                }
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${
                    formData.asthmaHistory ? "translate-x-5" : "translate-x-0.5"
                  } mt-0.5`}
                />
              </div>
            </label>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary-200"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
          ) : (
            <>
              <FiSave className="w-5 h-5" />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  );
}
