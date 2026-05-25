import React from "react";
import { Droplet, Phone, Mail, MapPin, Heart } from "lucide-react";

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8 border-t-4 border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <Droplet className="h-8 w-8 text-red-500 fill-red-500" />
              <span className="text-xl font-bold text-white tracking-wider">BDMS Bangladesh</span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm font-light leading-relaxed">
              রক্তদাতা ওয়েবসাইটের ব্লুপ্রিন্ট অনুযায়ী তৈরি একটি নির্ভরযোগ্য প্লাটফর্ম। আমাদের মূল উদ্দেশ্য হলো রক্তদাতা এবং গ্রহীতাদের মাঝে দ্রুত যোগাযোগ স্থাপন করা।
            </p>
            <div className="flex items-center space-x-1 text-xs text-gray-400">
              <span>Made with</span>
              <Heart className="h-3 w-3 text-red-500 fill-current" />
              <span>for a noble cause.</span>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">দ্রুত লিঙ্ক সমূহ</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <button 
                  onClick={() => setActiveTab("home")} 
                  className="hover:text-red-400 transition-colors cursor-pointer text-left"
                >
                  মূল পাতা (হোম)
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("donors")} 
                  className="hover:text-red-400 transition-colors cursor-pointer text-left"
                >
                  রক্তদাতা খুঁজুন
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("requests")} 
                  className="hover:text-red-400 transition-colors cursor-pointer text-left"
                >
                  জরুরি রক্তের অনুরোধ
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("register")} 
                  className="hover:text-red-400 transition-colors cursor-pointer text-left"
                >
                  রক্তদাতা হিসেবে যুক্ত হোন
                </button>
              </li>
            </ul>
          </div>

          {/* Emergency Hotlines */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">জরুরি যোগাযোগ</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-red-400 shrink-0" />
                <span>জাতীয় জরুরি সেবা: ৯৯৯</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-red-400 shrink-0" />
                <span>রক্ত সেবা হেল্পলাইন: ০১৭০০০০০০০০</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-red-400 shrink-0" />
                <span>support@bdms.org.bd</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-red-400 shrink-0" />
                <span>ঢাকা, বাংলাদেশ</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Legal copy */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Blood Donor Management System (BDMS) | সর্বস্বত্ব সংরক্ষিত।</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <span className="hover:text-gray-400 cursor-pointer">ব্যবহার বিধি</span>
            <span className="hover:text-gray-400 cursor-pointer">নিরাপত্তা ও পলিসি</span>
            <span className="hover:text-gray-400 cursor-pointer">সহায়তা</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
