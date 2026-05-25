import React, { useState } from "react";
import { Droplet, LogIn, LogOut, ShieldAlert, User as UserIcon, Menu, X, Landmark } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
}

export default function Header({ activeTab, setActiveTab, user, onLogout }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: "home", label: "হোম" },
    { id: "donors", label: "রক্তদাতা খুঁজুন" },
    { id: "requests", label: "জরুরি রক্তের অনুরোধ" },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-primary shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => handleNavClick("home")} id="brand-logo">
            <div className="bg-red-50 p-2 rounded-lg text-red-600 animate-pulse">
              <Droplet className="h-6 w-6 fill-red-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-none">BDMS</h1>
              <span className="text-xs text-red-600 font-medium tracking-wider">রক্তদাতা পোর্টাল</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id
                    ? "text-red-600 bg-red-50"
                    : "text-gray-600 hover:text-red-500 hover:bg-gray-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Auth Controls */}
          <div className="hidden md:flex items-center space-x-2">
            {user ? (
              <div className="flex items-center space-x-2">
                {user.role === "admin" && (
                  <button
                    id="admin-panel-badge-btn"
                    onClick={() => handleNavClick("admin")}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors border ${
                      activeTab === "admin"
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>এডমিন প্যানেল</span>
                  </button>
                )}

                <button
                  id="dashboard-avatar-btn"
                  onClick={() => handleNavClick("dashboard")}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === "dashboard"
                      ? "text-white bg-red-600"
                      : "text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>{user.name}</span>
                  <span className="text-[10px] bg-red-100 text-red-700 font-extrabold px-1.5 py-0.5 rounded-full">
                    {user.blood_group}
                  </span>
                </button>

                <button
                  id="logout-btn"
                  onClick={onLogout}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors tooltip"
                  title="লগআউট করুন"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  id="nav-login-btn"
                  onClick={() => handleNavClick("login")}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 border border-gray-200 transition-all cursor-pointer"
                >
                  <LogIn className="h-4 w-4 text-gray-500" />
                  <span>লগইন</span>
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => handleNavClick("register")}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all cursor-pointer"
                >
                  রেজিস্ট্রেশন
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-500 hover:text-gray-900 focus:outline-hidden"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Screen */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-2 pt-2 pb-4 space-y-1 shadow-inner">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-base font-medium ${
                activeTab === item.id
                  ? "bg-red-50 text-red-600"
                  : "text-gray-700 hover:bg-gray-50 hover:text-red-500"
              }`}
            >
              {item.label}
            </button>
          ))}

          {user ? (
            <div className="pt-4 pb-2 border-t border-gray-100 mt-2 space-y-1.5">
              <div className="px-3 py-1 text-xs text-gray-500 font-bold">
                লগইন আছেন: {user.name} ({user.blood_group})
              </div>
              
              {user.role === "admin" && (
                <button
                  onClick={() => handleNavClick("admin")}
                  className="flex items-center space-x-2 w-full text-left px-3 py-2 rounded-md text-base font-semibold text-amber-700 bg-amber-50"
                >
                  <ShieldAlert className="h-5 w-5" />
                  <span>এডমিন প্যানেল</span>
                </button>
              )}

              <button
                onClick={() => handleNavClick("dashboard")}
                className="flex items-center space-x-2 w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
              >
                <UserIcon className="h-5 w-5" />
                <span>আমার প্রোফাইল</span>
              </button>

              <button
                onClick={onLogout}
                className="flex items-center space-x-2 w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>লগআউট করুন</span>
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-gray-100 mt-2 space-y-2 px-3">
              <button
                onClick={() => handleNavClick("login")}
                className="flex items-center justify-center space-x-2 w-full py-2 border border-gray-300 rounded-md text-base font-medium text-gray-700"
              >
                <LogIn className="h-5 w-5 text-gray-500" />
                <span>লগইন</span>
              </button>
              <button
                onClick={() => handleNavClick("register")}
                className="block w-full text-center py-2 bg-red-600 text-white rounded-md text-base font-semibold"
              >
                রেজিস্ট্রেশন করুন
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
