/**
 * Sidebar Navigation Component
 * Main navigation sidebar with links
 */
import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiUser,
  FiBell,
  FiActivity,
  FiTrendingUp,
  FiWind,
} from "react-icons/fi";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: FiGrid },
  { path: "/alerts", label: "Alerts", icon: FiBell },
  { path: "/profile", label: "Profile", icon: FiUser },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-200">
              <FiActivity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">LungGuard</h1>
              <p className="text-xs text-gray-500">AI Health Platform</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
            Main Menu
          </p>
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary-50 text-primary-700 shadow-sm"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Info Card */}
        <div className="absolute bottom-6 left-4 right-4">
          <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <FiWind className="w-5 h-5" />
              <span className="text-sm font-semibold">Air Quality Tip</span>
            </div>
            <p className="text-xs text-primary-100 leading-relaxed">
              Keep your indoor air clean. Use air purifiers and houseplants to
              improve air quality.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
