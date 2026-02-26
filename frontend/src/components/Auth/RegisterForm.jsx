/**
 * Registration Form Component
 * Multi-field registration with health profile data
 */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";
import {
  FiUser,
  FiMail,
  FiLock,
  FiMapPin,
  FiActivity,
  FiUserPlus,
  FiHeart,
} from "react-icons/fi";

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    weight: "",
    height: "170",
    city: "",
    smokingStatus: false,
    asthmaHistory: false,
    dailyOutdoorHours: "2",
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Account, 2: Health Profile
  const { register } = useAuth();
  const navigate = useNavigate();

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
      await register({
        ...formData,
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        dailyOutdoorHours: parseFloat(formData.dailyOutdoorHours),
      });
      toast.success("Account created successfully! 🎉");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 to-teal-700 items-center justify-center p-12">
        <div className="max-w-md text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <FiActivity className="w-7 h-7" />
            </div>
            <span className="text-2xl font-bold">LungGuard AI</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            Start Your Health
            <br />
            Journey Today
          </h1>
          <p className="text-emerald-100 text-lg leading-relaxed">
            Create your personalized profile and get AI-powered insights about
            your lung health based on real-time air quality data.
          </p>
          <div className="mt-8 space-y-3">
            {[
              "Personalized risk assessment based on your health profile",
              "Real-time air quality monitoring for your location",
              "AI-powered predictions for proactive health management",
              "Smart alerts to protect you from harmful exposure",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 text-emerald-100">
                <div className="w-5 h-5 rounded-full bg-emerald-400/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs">✓</span>
                </div>
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-8 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-lg">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
              <FiActivity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800">
              LungGuard AI
            </span>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-1">
            Create Account
          </h2>
          <p className="text-gray-500 mb-6">
            Step {step} of 2:{" "}
            {step === 1 ? "Account Details" : "Health Profile"}
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div
              className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-primary-500" : "bg-gray-200"}`}
            ></div>
            <div
              className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-primary-500" : "bg-gray-200"}`}
            ></div>
          </div>

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      required
                      minLength={6}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <div className="relative">
                    <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Delhi, Mumbai, New York..."
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      formData.name &&
                      formData.email &&
                      formData.password &&
                      formData.city
                    ) {
                      setStep(2);
                    } else {
                      toast.warn("Please fill all fields");
                    }
                  }}
                  className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-200"
                >
                  Next: Health Profile →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder="25"
                      required
                      min={1}
                      max={120}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      placeholder="70"
                      required
                      min={20}
                      max={300}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      placeholder="170"
                      min={100}
                      max={250}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Daily Outdoor Hours
                  </label>
                  <input
                    type="number"
                    name="dailyOutdoorHours"
                    value={formData.dailyOutdoorHours}
                    onChange={handleChange}
                    placeholder="2"
                    min={0}
                    max={24}
                    step={0.5}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                  />
                </div>

                {/* Health toggles */}
                <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                  <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <FiHeart className="w-4 h-4 text-red-400" />
                    Health Conditions
                  </p>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-gray-600">Do you smoke?</span>
                    <div className="relative">
                      <input
                        type="checkbox"
                        name="smokingStatus"
                        checked={formData.smokingStatus}
                        onChange={handleChange}
                        className="sr-only"
                      />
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
                            formData.smokingStatus
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          } mt-0.5`}
                        />
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-gray-600">
                      History of Asthma?
                    </span>
                    <div className="relative">
                      <input
                        type="checkbox"
                        name="asthmaHistory"
                        checked={formData.asthmaHistory}
                        onChange={handleChange}
                        className="sr-only"
                      />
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
                            formData.asthmaHistory
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          } mt-0.5`}
                        />
                      </div>
                    </div>
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 px-4 border border-gray-200 text-gray-600 font-semibold rounded-xl hover:bg-gray-50 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary-200"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <FiUserPlus className="w-5 h-5" />
                        Create Account
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
