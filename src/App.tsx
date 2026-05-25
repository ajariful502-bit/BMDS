import React, { useState, useEffect } from "react";
import { 
  Droplet, Search, Users, Phone, MapPin, Calendar, Plus, Heart, 
  ShieldAlert, BarChart2, MessageSquare, Trash2, Edit2, UserPlus, 
  CheckCircle, XCircle, X, Lock, Mail, FileText, Check, Loader, Info,
  AlertCircle, ArrowRight, User as UserIcon
} from "lucide-react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { User, BloodRequest, LocationItem, Notice, ContactMessage, AdminStats } from "./types";
import { bangladeshData } from "./data/bangladeshData";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, PieChart, Pie, Cell 
} from "recharts";

export default function App() {
  // Page View Routing State
  const [activeTab, setActiveTab] = useState<string>("home");
  
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("bdms_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Global App States from DB
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [publicDonors, setPublicDonors] = useState<User[]>([]);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [notices, setNotices] = useState<Notice | null>(null);
  
  // Loading & Alert Indicators
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);
  const [showPopupAlert, setShowPopupAlert] = useState<boolean>(true);

  // Home Screen Search Context
  const [searchGroup, setSearchGroup] = useState<string>("");
  const [searchDistrict, setSearchDistrict] = useState<string>("");
  const [searchUpazila, setSearchUpazila] = useState<string>("");
  const [searchAvailableOnly, setSearchAvailableOnly] = useState<boolean>(false);

  // Auth Forms
  const [loginPhone, setLoginPhone] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [registerForm, setRegisterForm] = useState({
    name: "",
    blood_group: "O+",
    phone: "",
    email: "",
    district: "",
    upazila: "",
    gender: "পুরুষ",
    last_donation_date: "",
    password: "",
  });

  // New Blood Request Application Form
  const [newRequestForm, setNewRequestForm] = useState({
    patient_name: "",
    blood_group: "O+",
    hospital: "",
    contact_number: "",
    required_date: "",
    details: "",
    is_emergency: false,
  });

  // Guest Contact Form Input
  const [contactForm, setContactForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: ""
  });

  // Client Dashboard Update Form
  const [dashboardForm, setDashboardForm] = useState({
    name: "",
    blood_group: "",
    phone: "",
    email: "",
    district: "",
    upazila: "",
    gender: "",
    last_donation_date: "",
    password: "",
  });

  // Admin Console States (Dashboard metrics, lists)
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminDonors, setAdminDonors] = useState<User[]>([]);
  const [adminRequests, setAdminRequests] = useState<BloodRequest[]>([]);
  const [adminLocations, setAdminLocations] = useState<LocationItem[]>([]);
  const [adminContacts, setAdminContacts] = useState<ContactMessage[]>([]);
  const [adminNoticesForm, setAdminNoticesForm] = useState<Notice>({
    banner_message: "",
    popup_message: "",
    emergency_notice: ""
  });
  
  // Admin Editing Actions Temp State
  const [editingDonorId, setEditingDonorId] = useState<string | null>(null);
  const [editingDonorForm, setEditingDonorForm] = useState<any>(null);
  
  const [adminNewDonor, setAdminNewDonor] = useState({
    name: "",
    blood_group: "O+",
    phone: "",
    email: "",
    district: "",
    upazila: "",
    gender: "পুরুষ",
    last_donation_date: "",
    password: "password123",
    status: "active" as "active" | "inactive"
  });

  const [adminNewLocation, setAdminNewLocation] = useState({
    district: "",
    upazila: ""
  });

  // Admin Replies state
  const [replyMessageId, setReplyMessageId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState<string>("");

  // Recharts/Analytics Chart Data
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [adminSubTab, setAdminSubTab] = useState<"stats" | "donors" | "requests" | "locations" | "notices" | "contacts">("stats");

  // Filter donor list in screen Donors
  const [filteredDonors, setFilteredDonors] = useState<User[]>([]);

  // Action messages popup timer
  const triggerToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Safe Headers for Admin requests
  const getAdminHeaders = () => {
    return {
      "Content-Type": "application/json",
      "x-admin-auth": "admin-secret-passed"
    };
  };

  // Load Data on Start
  useEffect(() => {
    fetchLocations();
    fetchApprovedRequests();
    fetchNotices();
    fetchDonorsPublic();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "admin" && currentUser?.role === "admin") {
      fetchAdminStats();
      fetchAdminDonors();
      fetchAdminRequests();
      fetchAdminContacts();
      fetchAdminAnalytics();
    }
  }, [activeTab, currentUser]);

  // Synchronize dynamic searches immediately on Donors page or Home query
  useEffect(() => {
    let result = [...publicDonors];
    if (searchGroup) {
      result = result.filter(d => d.blood_group === searchGroup);
    }
    if (searchDistrict) {
      result = result.filter(d => d.district.toLowerCase() === searchDistrict.toLowerCase());
    }
    if (searchUpazila) {
      result = result.filter(d => d.upazila.toLowerCase().includes(searchUpazila.toLowerCase()));
    }
    if (searchAvailableOnly) {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      result = result.filter(d => {
        if (!d.last_donation_date || d.last_donation_date === "নেই") return true;
        const lastDon = new Date(d.last_donation_date);
        return lastDon < threeMonthsAgo;
      });
    }
    setFilteredDonors(result);
  }, [publicDonors, searchGroup, searchDistrict, searchUpazila, searchAvailableOnly]);

  // Sync profile update form with user state
  useEffect(() => {
    if (currentUser) {
      setDashboardForm({
        name: currentUser.name,
        blood_group: currentUser.blood_group,
        phone: currentUser.phone,
        email: currentUser.email || "",
        district: currentUser.district,
        upazila: currentUser.upazila,
        gender: currentUser.gender,
        last_donation_date: currentUser.last_donation_date || "নেই",
        password: "",
      });
    }
  }, [currentUser, activeTab]);

  // API - Locations Fetch
  const fetchLocations = async () => {
    try {
      const res = await fetch("/api/locations");
      if (res.ok) {
        const data = await res.json();
        setLocations(data);
        setAdminLocations(data);
      }
    } catch (err) {
      console.error("Error loading locations", err);
    }
  };

  // API - Public approved requests fetch
  const fetchApprovedRequests = async () => {
    try {
      const res = await fetch("/api/requests");
      if (res.ok) {
        const data = await res.json();
        setBloodRequests(data);
      }
    } catch (err) {
      console.error("Error loading blood requests", err);
    }
  };

  // API - Notices fetch
  const fetchNotices = async () => {
    try {
      const res = await fetch("/api/notices");
      if (res.ok) {
        const data = await res.json();
        setNotices(data);
        setAdminNoticesForm(data);
      }
    } catch (err) {
      console.error("Error loading notices", err);
    }
  };

  // API - Get active public donors
  const fetchDonorsPublic = async () => {
    try {
      const res = await fetch("/api/donors");
      if (res.ok) {
        const data = await res.json();
        setPublicDonors(data);
      }
    } catch (err) {
      console.error("Error loading public donors", err);
    }
  };

  // API - Admin Stats
  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAdminStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // API - Admin Donors list fetch
  const fetchAdminDonors = async () => {
    try {
      const res = await fetch("/api/admin/donors", {
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAdminDonors(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // API - Admin All Requests list fetch
  const fetchAdminRequests = async () => {
    try {
      const res = await fetch("/api/admin/requests", {
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAdminRequests(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // API - Admin Contacts fetch
  const fetchAdminContacts = async () => {
    try {
      const res = await fetch("/api/admin/contacts", {
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAdminContacts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // API - Admin Analytics charts fetch
  const fetchAdminAnalytics = async () => {
    try {
      const res = await fetch("/api/admin/analytics", {
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // USER ACTION - Login Submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone || !loginPassword) {
      triggerToast("মোবাইল নম্বর ও পাসওয়ার্ড প্রদান করুন।", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: loginPhone, password: loginPassword })
      });

      const result = await response.json();
      if (!response.ok) {
        triggerToast(result.error || "লগইন সফল হয়নি।", "error");
      } else {
        triggerToast("সাফল্যপূর্বক লগইন করা হয়েছে। স্বাগতম!", "success");
        setCurrentUser(result.user);
        localStorage.setItem("bdms_user", JSON.stringify(result.user));
        
        // Auto Route to dashboards
        if (result.user.role === "admin") {
          setActiveTab("admin");
        } else {
          setActiveTab("dashboard");
        }
        setLoginPhone("");
        setLoginPassword("");
      }
    } catch (err) {
      triggerToast("সার্ভার সংযোগে সমস্যা হয়েছে।", "error");
    } finally {
      setLoading(false);
    }
  };

  // USER ACTION - Register Submission
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, blood_group, phone, district, upazila, gender, password } = registerForm;
    if (!name || !blood_group || !phone || !district || !upazila || !password) {
      triggerToast("লাল তারকা চিহ্নিত বা গুরুত্বপূর্ণ ঘরগুলো পূরণ করুন।", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerForm)
      });
      const result = await response.json();
      if (!response.ok) {
        triggerToast(result.error || "রেজিস্ট্রেশন ব্যর্থ হয়েছে।", "error");
      } else {
        triggerToast("রেজিস্ট্রেশন সফল হয়েছে! অনুগ্রহ করে লগইন করুন।", "success");
        setActiveTab("login");
        setLoginPhone(phone); // Prepopulate phone
        setRegisterForm({
          name: "",
          blood_group: "O+",
          phone: "",
          email: "",
          district: "",
          upazila: "",
          gender: "পুরুষ",
          last_donation_date: "",
          password: "",
        });
      }
    } catch (err) {
      triggerToast("সার্ভার সংকেত ব্যর্থ হয়েছে।", "error");
    } finally {
      setLoading(false);
    }
  };

  // USER ACTION - Submit Emergency Request
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const { patient_name, blood_group, hospital, contact_number, required_date } = newRequestForm;
    if (!patient_name || !blood_group || !hospital || !contact_number || !required_date) {
      triggerToast("অনুরোধের প্রয়োজনীয় তথ্যগুলো প্রদান করুন।", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/requests/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRequestForm)
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "অনুরোধ পোস্ট করা সম্ভব হয়নি।", "error");
      } else {
        triggerToast("জরুরি রক্তের অনুরোধটি গৃহীত হয়েছে। এডমিন অনুমোদনের পর এটি প্রদর্শিত হবে।", "success");
        setNewRequestForm({
          patient_name: "",
          blood_group: "O+",
          hospital: "",
          contact_number: "",
          required_date: "",
          details: "",
          is_emergency: false,
        });
        setActiveTab("requests");
        fetchApprovedRequests();
      }
    } catch (err) {
      triggerToast("সার্ভার ত্রুটি। অনুগ্রহ করে আবার চেষ্টা করুন।", "error");
    } finally {
      setLoading(false);
    }
  };

  // USER ACTION - Profile Update (Dashboard Screen)
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/donors/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dashboardForm)
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "তথ্য আপডেট সম্ভব হয়নি।", "error");
      } else {
        triggerToast("আপনার রক্তদাতা তথ্য সফলভাবে আপডেট করা হয়েছে।", "success");
        setCurrentUser(data.user);
        localStorage.setItem("bdms_user", JSON.stringify(data.user));
      }
    } catch (err) {
      triggerToast("সংযোগে ব্যর্থতা।", "error");
    } finally {
      setLoading(false);
    }
  };

  // GUEST ACTION - Contact Submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, phone, message } = contactForm;
    if (!name || !phone || !message) {
      triggerToast("কন্টাক্ট ফর্মের নাম, মোবাইল এবং বার্তা আবশ্যক।", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm)
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "বার্তা পাঠানো সম্ভব হয়নি।", "error");
      } else {
        triggerToast("আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। এডমিন প্যানেল থেকে উত্তর জানানো হবে।", "success");
        setContactForm({ name: "", phone: "", email: "", message: "" });
      }
    } catch (err) {
      triggerToast("বার্তা প্রেরণ ব্যর্থ হয়েছে।", "error");
    } finally {
      setLoading(false);
    }
  };

  // ADMIN ACTION - Save/Update Notice Alert Settings
  const handleSaveNotices = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/notices", {
        method: "PUT",
        headers: getAdminHeaders(),
        body: JSON.stringify(adminNoticesForm)
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast("সিস্টেম নোটিশ বোর্ড ও পপআপ এলার্ট সফলভাবে আপডেট হয়েছে।", "success");
        fetchNotices();
      } else {
        triggerToast(data.error || "আপডেট ব্যর্থ হয়েছে।", "error");
      }
    } catch (err) {
      triggerToast("সংযোগে সমস্যা হয়েছে।", "error");
    }
  };

  // ADMIN ACTION - Reply to support inquirer message
  const handleSendReply = async (id: string) => {
    if (!adminReplyText) {
      triggerToast("উত্তরের বিবরণ খালি রাখা যাবে না।", "error");
      return;
    }
    try {
      const res = await fetch(`/api/admin/contacts/${id}/reply`, {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify({ reply: adminReplyText })
      });
      if (res.ok) {
        triggerToast("বার্তাটির উত্তর সংরক্ষণ করা হয়েছে।", "success");
        setReplyMessageId(null);
        setAdminReplyText("");
        fetchAdminContacts();
      } else {
        triggerToast("উত্তর সংরক্ষণ করতে সমস্যা হয়েছে।", "error");
      }
    } catch (err) {
      triggerToast("সংযোগে ব্যর্থতা।", "error");
    }
  };

  // ADMIN ACTION - Add Location Node
  const handleAddLocationAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNewLocation.district || !adminNewLocation.upazila) {
      triggerToast("জেলা এবং উপজেলা উভয় ফিল্ড আবশ্যক।", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/locations/add", {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(adminNewLocation)
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast(`${adminNewLocation.district} - ${adminNewLocation.upazila} সফলভাবে ডাটাবেজে যুক্ত করা হয়েছে।`, "success");
        setAdminNewLocation({ district: "", upazila: "" });
        fetchLocations();
      } else {
        triggerToast(data.error || "লোকেশন ডুপ্লিকেট বা অনুপযুক্ত।", "error");
      }
    } catch (err) {
      triggerToast("লোকেশন যোগ করতে ব্যর্থতা।", "error");
    }
  };

  // ADMIN ACTION - Delete Location
  const handleDeleteLocationAdmin = async (id: string) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই লোকেশন নোডটি ডিলিট করতে চান?")) return;
    try {
      const res = await fetch(`/api/admin/locations/${id}`, {
        method: "DELETE",
        headers: getAdminHeaders()
      });
      if (res.ok) {
        triggerToast("লোকেশন ডাটাবেজ থেকে মুছে ফেলা হয়েছে।", "success");
        fetchLocations();
      } else {
        triggerToast("লোকেশন নিষ্কাশনে বাধা!", "error");
      }
    } catch (err) {
      triggerToast("লোকেশন রিমুভ ব্যর্থ।", "error");
    }
  };

  // ADMIN ACTION - Blood Requests approvals & emergency tags
  const handleApproveRequest = async (id: string, status: "pending" | "approved", isEmergency: boolean) => {
    try {
      const res = await fetch(`/api/admin/requests/approval/${id}`, {
        method: "PUT",
        headers: getAdminHeaders(),
        body: JSON.stringify({ status, is_emergency: isEmergency })
      });
      if (res.ok) {
        triggerToast(`রক্তের অনুরোধটির বিবরণ ও স্ট্যাটাস আপডেট করা হয়েছে।`, "success");
        fetchAdminRequests();
        fetchApprovedRequests();
      }
    } catch (err) {
      triggerToast("অনুমোদন আপডেট ব্যর্থ।", "error");
    }
  };

  // ADMIN ACTION - Delete Blood Request
  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই জরুরি রক্তের পোস্টটি মুছে ফেলতে চান?")) return;
    try {
      const res = await fetch(`/api/admin/requests/delete/${id}`, {
        method: "DELETE",
        headers: getAdminHeaders()
      });
      if (res.ok) {
        triggerToast("রক্তের অনুরোধ সফলভাবে মুছে ফেলা হয়েছে।", "success");
        fetchAdminRequests();
        fetchApprovedRequests();
      }
    } catch (err) {
      triggerToast("ডিলিট করতে সমস্যা হয়েছে।", "error");
    }
  };

  // ADMIN ACTION - Add donor member directly
  const handleAdminAddNewDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNewDonor.name || !adminNewDonor.phone || !adminNewDonor.district || !adminNewDonor.upazila) {
      triggerToast("দয়া করে নতুন সদস্যের নাম, ফোন এবং ঠিকানা দিন।", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/donors/add", {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(adminNewDonor)
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast("নতুন রক্তদাতা সদস্যকে সফলভাবে যুক্ত করা হয়েছে।", "success");
        setAdminNewDonor({
          name: "",
          blood_group: "O+",
          phone: "",
          email: "",
          district: "",
          upazila: "",
          gender: "পুরুষ",
          last_donation_date: "",
          password: "password123",
          status: "active"
        });
        fetchAdminDonors();
      } else {
        triggerToast(data.error || "সদস্য যুক্ত করা যায়নি।", "error");
      }
    } catch (err) {
      triggerToast("ব্যর্থ হয়েছে।", "error");
    }
  };

  // ADMIN ACTION - Toggle Block/Unblock status of member
  const handleToggleMember = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/donors/toggle-status/${id}`, {
        method: "PUT",
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        triggerToast(`সদস্যের স্ট্যাটাস পরিবর্তন সফল: ${data.user.status === "active" ? "সক্রিয়" : "ব্লকড"}`, "success");
        fetchAdminDonors();
        fetchDonorsPublic();
      }
    } catch (err) {
      triggerToast("স্ট্যাটাস পরিবর্তনে সমস্যা হয়েছে।", "error");
    }
  };

  // ADMIN ACTION - Delete Donor from DB
  const handleDeleteDonor = async (id: string) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই রক্তদাতাকে পোর্টাল থেকে সম্পূর্ণ মুছে ফেলতে চান?")) return;
    try {
      const res = await fetch(`/api/admin/donors/delete/${id}`, {
        method: "DELETE",
        headers: getAdminHeaders()
      });
      if (res.ok) {
        triggerToast("রক্তদাতা সফলভাবে সিস্টেম থেকে মুছে ফেলা হয়েছে।", "success");
        fetchAdminDonors();
        fetchDonorsPublic();
      }
    } catch (err) {
      triggerToast("মুছে ফেলার কাজ ব্যর্থ হয়েছে।", "error");
    }
  };

  // ADMIN ACTION - Edit member loader
  const loadEditDonorForm = (donor: User) => {
    setEditingDonorId(donor.id);
    setEditingDonorForm({ ...donor, password: "" });
  };

  // ADMIN ACTION - Edit member submit
  const submitEditDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDonorForm || !editingDonorId) return;
    try {
      const res = await fetch(`/api/admin/donors/edit/${editingDonorId}`, {
        method: "PUT",
        headers: getAdminHeaders(),
        body: JSON.stringify(editingDonorForm)
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast("সদস্যের তথ্যাদি সফলভাবে সংশোধন করা হয়েছে।", "success");
        setEditingDonorId(null);
        setEditingDonorForm(null);
        fetchAdminDonors();
        fetchDonorsPublic();
      } else {
        triggerToast(data.error || "সংশোধন ব্যর্থ হয়েছে।", "error");
      }
    } catch (err) {
      triggerToast("ডাটা আপডেট সংযোগে সমস্যা।", "error");
    }
  };

  // Reset search variables
  const resetSearch = () => {
    setSearchGroup("");
    setSearchDistrict("");
    setSearchUpazila("");
    setSearchAvailableOnly(false);
  };

  // Simple logout handle
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("bdms_user");
    triggerToast("সাফল্যপূর্বক লগআউট করা হয়েছে। ধন্যবাদ!", "info");
    setActiveTab("home");
  };

  // Easy pre-selected Group & Go search
  const triggerQuickSearch = (group: string) => {
    setSearchGroup(group);
    setActiveTab("donors");
  };

  return (
    <div id="bdms-app" className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans transition-colors duration-200">
      
      {/* Scrollable Banner message */}
      {notices?.banner_message && (
        <div id="emergency-banner-notification" className="bg-[#1E293B] border-b border-rose-950 text-white py-2 px-4 text-xs font-semibold overflow-hidden relative select-none">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2 shrink-0 bg-[#DC2626] px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-extrabold animate-bounce">
              ঘোষণা
            </div>
            <marquee className="mx-4 text-slate-100" scrollamount="4">
              {notices.banner_message}
            </marquee>
            <div className="hidden sm:block shrink-0 text-slate-400 font-mono text-[11px]">
              হেল্পলাইন: ০৯৬১২৩-৪৫৬৭৮
            </div>
          </div>
        </div>
      )}

      {/* Header element */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} user={currentUser} onLogout={handleLogout} />

      {/* Global Toast component */}
      {toast && (
        <div 
          id="system-notification-toast"
          className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-4 rounded-xl shadow-xl border transition-all duration-300 max-w-md ${
            toast.type === "success" 
              ? "bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]" 
              : toast.type === "error" 
              ? "bg-[#FFF1F2] border-[#FDA4AF] text-[#9F1239]" 
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="h-5 w-5 text-[#DC2626] shrink-0" />
          ) : toast.type === "error" ? (
            <AlertCircle className="h-5 w-5 text-[#E11D48] shrink-0" />
          ) : (
            <Info className="h-5 w-5 text-blue-500 shrink-0" />
          )}
          <p className="text-sm font-medium">{toast.msg}</p>
          <button onClick={() => setToast(null)} className="text-gray-400 hover:text-gray-900 ml-auto focus:outline-hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Pop up dengue and system notification modal on homepage */}
      {showPopupAlert && notices?.popup_message && activeTab === "home" && (
        <div id="system-popup-alert-container" className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div id="system-popup-card" className="bg-white rounded-xl shadow-2xl max-w-md w-full border-2 border-[#DC2626] overflow-hidden transform scale-100 transition-transform">
            <div className="bg-[#DC2626] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-white fill-white animate-pulse" />
                <span className="font-bold tracking-wide">জরুরি সতর্কতা ও নোটিশ</span>
              </div>
              <button 
                onClick={() => setShowPopupAlert(false)} 
                className="text-white hover:bg-red-800 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-red-50 p-4 border-l-4 border-[#DC2626] rounded-r-lg">
                <p className="text-sm leading-relaxed text-gray-800 font-semibold mb-2">
                  প্রিয় রক্তদাতা / রক্তগ্রহীতা,
                </p>
                <p className="text-sm leading-relaxed text-gray-700">
                  {notices.popup_message}
                </p>
              </div>
              
              {notices.emergency_notice && (
                <div className="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <span className="font-extrabold block mb-1">নিরাপত্তা সতর্কতা:</span>
                  {notices.emergency_notice}
                </div>
              )}

              <div className="pt-2 text-right">
                <button
                  id="dismiss-popup-btn"
                  onClick={() => setShowPopupAlert(false)}
                  className="px-5 py-2.5 bg-[#1E293B] hover:bg-slate-800 text-white rounded-lg text-sm font-semibold transition-all shadow-md cursor-pointer"
                >
                  বুঝেছি, বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Root Layout Content */}
      <main className="flex-grow">
        
        {/* ================= HEADER HERO AND TAB - HOME ================= */}
        {activeTab === "home" && (
          <div id="home-view" className="space-y-12 pb-16">
            
            {/* Geometric Hero with Search Sidebar */}
            <section id="hero-banner-section" className="bg-[#1E293B] text-white py-12 md:py-20 border-b-4 border-[#DC2626] shadow-md px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
                
                {/* Left side text and info */}
                <div className="lg:col-span-7 space-y-6">
                  <span className="inline-block bg-[#DC2626] text-white text-xs uppercase px-3 py-1 rounded-sm font-bold tracking-widest">
                    BDMS BANGLADESH
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F1F5F9] leading-tight font-sans">
                    রক্ত দিন, জীবন বাঁচান। <br/>
                    <span className="text-[#DC2626]">আপনার এক ব্যাগ রক্তই</span> যথেষ্ট।
                  </h1>
                  <p className="text-slate-300 text-base sm:text-lg max-w-xl font-light leading-relaxed">
                    বাংলাদেশের বৃহত্তম অনলাইন রক্তদাতা ম্যানেজমেন্ট সিস্টেম (BDMS)। জেলা এবং উপজেলা ভিত্তিক রক্তদাতা খোঁজা এখন সহজ ও নিরাপদ। রক্তদান করে মানবতার পাশে থাকুন।
                  </p>
                  
                  {/* Stats Counter under hero description */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800 max-w-md">
                    <div>
                      <span className="block text-2xl sm:text-3xl font-extrabold text-[#DC2626]">১০,০০০+</span>
                      <span className="text-xs text-slate-400">নিবন্ধিত রক্তদাতা</span>
                    </div>
                    <div>
                      <span className="block text-2xl sm:text-3xl font-extrabold text-[#DC2626]">৬৪+</span>
                      <span className="text-xs text-slate-400">জেলা কভারেজ</span>
                    </div>
                    <div>
                      <span className="block text-2xl sm:text-3xl font-extrabold text-[#DC2626]">৫,৫০০+</span>
                      <span className="text-xs text-slate-400">সফল রক্তদান</span>
                    </div>
                  </div>
                </div>

                {/* Right side search float box */}
                <div className="lg:col-span-5">
                  <div id="hero-search-card" className="bg-white text-gray-900 rounded-xl p-6 sm:p-8 shadow-2xl border-t-8 border-[#DC2626]">
                    <div className="flex items-center space-x-2 mb-6">
                      <Search className="h-5 w-5 text-[#DC2626]" />
                      <h2 className="text-lg font-bold text-gray-900">তাৎক্ষণিক রক্তদাতা অনুসন্ধান</h2>
                    </div>
                    
                    <form onSubmit={(e) => { e.preventDefault(); setActiveTab("donors"); }} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">প্রয়োজনীয় রক্তের গ্রুপ <span className="text-[#DC2626]">*</span></label>
                        <select 
                          id="search-blood-group-select"
                          value={searchGroup}
                          onChange={(e) => setSearchGroup(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-[#DC2626] outline-hidden text-gray-800"
                        >
                          <option value="">নির্বাচন করুন (সব রক্তের গ্রুপ)</option>
                          {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">জেলা</label>
                          <select 
                            id="search-district-select"
                            value={searchDistrict}
                            onChange={(e) => {
                              setSearchDistrict(e.target.value);
                              setSearchUpazila(""); // Reset upazila when district changes
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                          >
                            <option value="">সকল জেলা</option>
                            {bangladeshData.map(division => (
                              <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                                {division.districts.map(dst => (
                                  <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">উপজেলা / থানা</label>
                          <select 
                            id="search-upazila-select"
                            value={searchUpazila}
                            onChange={(e) => setSearchUpazila(e.target.value)}
                            disabled={!searchDistrict}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white disabled:opacity-60"
                          >
                            <option value="">সকল উপজেলা</option>
                            {searchDistrict ? (
                              bangladeshData
                                .flatMap(div => div.districts)
                                .find(d => d.bn === searchDistrict)
                                ?.upazilas.map(up => (
                                  <option key={up.bn} value={up.bn}>{up.bn}</option>
                                ))
                            ) : (
                              <option value="" disabled>প্রথমে জেলা নির্বাচন করুন</option>
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 py-2">
                        <input 
                          type="checkbox" 
                          id="search-available-checkbox"
                          checked={searchAvailableOnly}
                          onChange={(e) => setSearchAvailableOnly(e.target.checked)}
                          className="rounded border-gray-300 text-[#DC2626] focus:ring-[#DC2626] h-4 w-4 cursor-pointer"
                        />
                        <label htmlFor="search-available-checkbox" className="text-xs text-gray-600 select-none cursor-pointer font-semibold">
                          রক্তদানের জন্য প্রস্তুতদের অগ্রাধিকার দিন (৩ মাস ব্যবধান)
                        </label>
                      </div>

                      <button
                        type="submit"
                        id="submit-hero-search-btn"
                        className="w-full flex items-center justify-center space-x-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white py-3 rounded-lg font-bold transition-all shadow-md cursor-pointer"
                      >
                        <Search className="h-5 w-5" />
                        <span>রক্তদাতা খুঁজুন</span>
                      </button>
                    </form>
                  </div>
                </div>

              </div>
            </section>

            {/* Content Segment */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: Emergency Posts & Recent Donors */}
                <div className="lg:col-span-8 space-y-12">
                  
                  {/* Emergency Requests Area */}
                  <div>
                    <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-200">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-1.5 h-6 bg-[#DC2626] rounded-xs"></div>
                        <h2 className="text-xl font-bold text-gray-900">জরুরি রক্তের অনুরোধসমূহ (Emergency Requests)</h2>
                      </div>
                      <button 
                        onClick={() => setActiveTab("requests")} 
                        className="flex items-center space-x-1.5 text-xs font-bold text-[#DC2626] hover:text-red-700 hover:underline transition-colors cursor-pointer"
                      >
                        <span>সকল অনুরোধ দেখুন</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {bloodRequests.length === 0 ? (
                      <div className="bg-white p-8 rounded-xl border border-gray-200 text-center text-gray-500">
                        <AlertCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        কোনো অনুমোদিত রক্তের অনুরোধ এই মুহূর্তে পাওয়া যায়নি।
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bloodRequests.slice(0, 4).map((req) => (
                          <div 
                            key={req.id} 
                            className={`p-5 rounded-xl bg-white border shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                              req.is_emergency ? "border-l-4 border-l-[#DC2626] border-gray-200" : "border-gray-200"
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between mb-3">
                                <span className="bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] rounded-md px-3 py-1 font-extrabold text-base tracking-wide shadow-xs shrink-0">
                                  {req.blood_group}
                                </span>
                                {req.is_emergency && (
                                  <span className="bg-[#DC2626] text-white text-[9px] uppercase tracking-widest font-extrabold px-2 py-0.5 rounded-sm shrink-0 animate-pulse">
                                    জরুরি (Critical)
                                  </span>
                                )}
                              </div>

                              <h3 className="font-bold text-[#1E293B] text-sm md:text-base leading-tight mb-2">
                               {req.hospital}
                              </h3>
                              <div className="space-y-1.5 text-xs text-gray-600 mb-4 font-medium">
                                <p className="flex items-center space-x-1">
                                  <Users className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                  <span>রোগী: {req.patient_name}</span>
                                </p>
                                <p className="flex items-center space-x-1">
                                  <Calendar className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                                  <span>প্রয়োজন: <strong className="text-gray-900">{req.required_date}</strong></span>
                                </p>
                                {req.details && (
                                  <p className="italic text-[11px] text-gray-500 line-clamp-2 pt-1 border-t border-gray-50">
                                    "{req.details}"
                                  </p>
                                )}
                              </div>
                            </div>

                            <a 
                              href={`tel:${req.contact_number}`}
                              className="mt-2 w-full flex items-center justify-center space-x-2 bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-semibold py-2 rounded-lg transition-all"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>কল করুন: {req.contact_number}</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Select Grid to Trigger Search by Blood type */}
                  <div className="bg-white p-6 rounded-xl border border-gray-200">
                    <div className="flex items-center space-x-2.5 mb-4">
                      <Droplet className="h-5 w-5 text-[#DC2626]" />
                      <h3 className="text-base font-bold text-gray-900">ব্রাউজ করুন রক্তের গ্রুপ অনুযায়ী</h3>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"].map(grp => (
                        <button
                          key={grp}
                          onClick={() => triggerQuickSearch(grp)}
                          className="bg-gray-50 hover:bg-red-50 hover:border-[#DC2626] text-gray-700 hover:text-[#DC2626] border border-gray-200 rounded-lg p-3 text-center transition-all cursor-pointer"
                        >
                          <span className="block text-base font-extrabold">{grp}</span>
                          <span className="text-[10px] text-gray-450 block font-light">দাতা খোঁজুন</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Guest Contact Inquiries Form Section */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
                    <div className="flex items-center space-x-2.5 mb-4 border-b border-gray-150 pb-2">
                      <MessageSquare className="h-5 w-5 text-[#DC2626]" />
                      <h3 className="text-base font-bold text-gray-900">সহায়তা এবং যোগাযোগের জন্য বার্তা পাঠান</h3>
                    </div>
                    
                    <form onSubmit={handleContactSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">আপনার নাম <span className="text-red-500">*</span></label>
                        <input 
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                          placeholder="উদা: মোঃ আরিফ"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">যথাযথ মোবাইল নম্বর <span className="text-red-500">*</span></label>
                        <input 
                          type="tel"
                          required
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                          placeholder="যেমন: ০১৭১১-XXXXXX"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">ইমেইল ঠিকানা (ঐচ্ছিক)</label>
                        <input 
                          type="email"
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                          placeholder="arif@gmail.com"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">বার্তার বিষদ বিবরণ <span className="text-red-500">*</span></label>
                        <textarea 
                          required
                          rows={3}
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white resize-none"
                          placeholder="আপনার বার্তাটি বা প্রয়োজনীয়তাটি আলোচনা করুন..."
                        />
                      </div>
                      <div className="md:col-span-2 text-right">
                        <button 
                          type="submit" 
                          className="px-6 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
                        >
                          বার্তা পাঠান
                        </button>
                      </div>
                    </form>
                  </div>

                </div>

                {/* Right Side: Statistics & Admin Access Grid */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Statistics Panel */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 pb-2">
                      <div className="w-1 h-5 bg-[#DC2626] rounded-xs"></div>
                      <h3 className="text-lg font-bold text-gray-900">পরিসংখ্যান (BDMS Stats)</h3>
                    </div>

                    <div className="bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                      <div className="absolute right-0 bottom-0 opacity-10">
                        <Droplet className="h-44 w-44 text-white fill-current translate-x-12 translate-y-12" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6 relative z-10">
                        <div className="text-center md:text-left border-r border-[#ffffff20] pr-2">
                          <span className="block text-3xl font-extrabold">{publicDonors.length}</span>
                          <span className="text-[10px] uppercase font-bold text-red-200">সক্রিয় সদস্য</span>
                        </div>
                        <div className="text-center md:text-left">
                          <span className="block text-3xl font-extrabold">{bloodRequests.length + 8}</span>
                          <span className="text-[10px] uppercase font-bold text-red-200">মোট অনুমোদিত পোস্ট</span>
                        </div>
                        <div className="text-center md:text-left border-r border-[#ffffff20] pr-2 pt-2">
                          <span className="block text-3xl font-extrabold">১০৪+</span>
                          <span className="text-[10px] uppercase font-bold text-red-200">অঞ্চল কভারেজ</span>
                        </div>
                        <div className="text-center md:text-left pt-2">
                          <span className="block text-3xl font-extrabold">১৫০+</span>
                          <span className="text-[10px] uppercase font-bold text-red-200">দ্রুত রক্তদান</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Donor Registration CTA Block */}
                  <div className="bg-[#1E293B] text-white p-6 rounded-xl shadow-md space-y-4 border-2 border-slate-800">
                    <h3 className="text-lg font-bold text-[#F1F5F9]">হতে চান একজন রক্তদাতা?</h3>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      আপনার নিবন্ধনের মাধ্যমে যেকোনো সময় ডাক পেতে পারেন বিপন্ন মানুষের জীবন বাঁচাতে। আজই আপনার নাম ও গ্রুপ যুক্ত করুন BDMS সিস্টেমে।
                    </p>
                    <button
                      onClick={() => setActiveTab("register")}
                      className="w-full py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-lg transition-all tracking-wider shadow-xs transform active:scale-95 cursor-pointer"
                    >
                      রেজিস্ট্রেশন করুন
                    </button>
                  </div>

                  {/* Notices Display Board on Home */}
                  {notices?.popup_message && (
                    <div className="bg-[#FEF2F2] border border-[#FCA5A5] p-5 rounded-xl">
                      <div className="flex items-center space-x-2 text-[#991B1B] font-bold text-sm mb-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>চলতি জরুরি নোটিশ বোর্ড</span>
                      </div>
                      <p className="text-xs text-[#7F1D1D] leading-relaxed">
                        {notices.popup_message}
                      </p>
                    </div>
                  )}

                  {/* Admin Fast track banner */}
                  <div className="p-4 bg-gray-150 border-2 border-dashed border-gray-300 rounded-xl text-center space-y-2">
                    <p className="text-xs text-gray-500 font-medium">সদস্য ও অনুরোধসমূহের নিয়ন্ত্রণের জন্য এডমিন ড্যাশবোর্ডে প্রবেশ করুন।</p>
                    <button 
                      onClick={() => setActiveTab("login")} 
                      className="px-4 py-1.5 bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-all"
                    >
                      এডমিন লগইন
                    </button>
                  </div>

                </div>

              </div>
            </div>

          </div>
        )}

        {/* ================= VIEW: DONORS SEARCH & LIST ================= */}
        {activeTab === "donors" && (
          <div id="donors-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div className="flex items-center space-x-2.5 pb-2 border-b border-gray-200">
              <div className="w-1.5 h-6 bg-[#DC2626] rounded-xs"></div>
              <h2 className="text-2xl font-black text-gray-900">নিবন্ধিত রক্তদাতার তালিকা (Blood Donors List)</h2>
            </div>

            {/* Filter controls */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">রক্তের গ্রুপ</label>
                <select 
                  value={searchGroup}
                  onChange={(e) => setSearchGroup(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-hidden"
                >
                  <option value="">সকল রক্ত গ্রুপ</option>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">জেলা</label>
                <select
                  value={searchDistrict}
                  onChange={(e) => {
                    setSearchDistrict(e.target.value);
                    setSearchUpazila(""); // Reset upazila when district changes
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-hidden focus:bg-white"
                >
                  <option value="">সকল জেলা</option>
                  {bangladeshData.map(division => (
                    <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                      {division.districts.map(dst => (
                        <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">উপজেলা / থানা</label>
                <select 
                  value={searchUpazila}
                  onChange={(e) => setSearchUpazila(e.target.value)}
                  disabled={!searchDistrict}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-hidden focus:bg-white disabled:opacity-60"
                >
                  <option value="">সকল উপজেলা</option>
                  {searchDistrict ? (
                    bangladeshData
                      .flatMap(div => div.districts)
                      .find(d => d.bn === searchDistrict)
                      ?.upazilas.map(up => (
                        <option key={up.bn} value={up.bn}>{up.bn}</option>
                      ))
                  ) : (
                    <option value="" disabled>প্রথমে জেলা নির্বাচন করুন</option>
                  )}
                </select>
              </div>

              <div className="md:col-span-2 py-2 md:py-0 self-center">
                <label className="flex items-center space-x-2 text-xs text-gray-600 font-bold cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={searchAvailableOnly}
                    onChange={(e) => setSearchAvailableOnly(e.target.checked)}
                    className="rounded border-gray-300 text-[#DC2626] h-4 w-4"
                  />
                  <span>শুধুমাত্র প্রাপ্তিসাধ্য</span>
                </label>
              </div>

              <div className="md:col-span-1">
                <button 
                  onClick={resetSearch}
                  className="w-full px-3 py-2 bg-gray-250 hover:bg-gray-300 text-gray-700 font-bold rounded-lg text-xs transition-all cursor-pointer"
                >
                  রিসেট
                </button>
              </div>
            </div>

            {/* Results Grid */}
            <div>
              <p className="text-gray-500 text-xs font-medium mb-3">
                ফিল্টার অনুযায়ী পাওয়া গেছে: <strong>{filteredDonors.length} জন</strong> রক্তদাতা
              </p>

              {filteredDonors.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 text-center p-12 text-gray-400">
                  <Search className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  এই ফিল্টারে কোনো রক্তদাতা পাওয়া যায়নি। দয়া করে রক্তের গ্রুপ পরিবর্তন করে খুঁজুন।
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredDonors.map((donor) => {
                    // Check availability logic
                    let isAvailable = true;
                    if (donor.last_donation_date && donor.last_donation_date !== "নেই") {
                      const lDate = new Date(donor.last_donation_date);
                      const diffDays = Math.floor((Date.now() - lDate.getTime()) / (1000 * 60 * 60 * 24));
                      isAvailable = diffDays >= 90; // 3 months availability
                    }

                    return (
                      <div key={donor.id} className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition-all">
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900 text-base">{donor.name}</h3>
                            <span className="bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] font-black rounded-lg px-3 py-1 text-base tracking-wide">
                              {donor.blood_group}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs text-gray-600 mb-4 font-semibold">
                            <p className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                              <span>স্থান: {donor.upazila}, {donor.district}</span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                              <span>সর্বশেষ রক্তদান: {donor.last_donation_date === "নেই" ? "কখনো নয়" : donor.last_donation_date}</span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Users className="h-4 w-4 text-gray-400 shrink-0" />
                              <span>লিঙ্গ: {donor.gender}</span>
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-bold ${
                            isAvailable ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? "bg-green-600 animate-ping" : "bg-amber-600"}`}></span>
                            <span>{isAvailable ? "রক্তদানে প্রস্তুত" : "অপ্রস্তুত (বিরতি)"}</span>
                          </span>

                          <a 
                            href={`tel:${donor.phone}`}
                            className="flex items-center space-x-1 px-3 py-1.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-lg transition-all"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>কল দিন ({donor.phone})</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ================= VIEW: EMERGENCY BLOOD REQUESTS ================= */}
        {activeTab === "requests" && (
          <div id="requests-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Submissions Form */}
              <div className="lg:col-span-5 bg-white rounded-xl shadow-xs border border-gray-200 p-6 md:p-8 space-y-6">
                <div className="flex items-center space-x-2.5 border-b border-gray-150 pb-3">
                  <Plus className="h-5 w-5 text-[#DC2626]" />
                  <h2 className="text-xl font-bold text-gray-900">নতুন জরুরি আবেদন পোস্ট করুন</h2>
                </div>

                <form onSubmit={handleCreateRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">রোগীর নাম <span className="text-[#DC2626]">*</span></label>
                    <input 
                      type="text"
                      required
                      value={newRequestForm.patient_name}
                      onChange={(e) => setNewRequestForm({ ...newRequestForm, patient_name: e.target.value })}
                      placeholder="উদা: মোঃ শফিক"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase mb-1">প্রয়োজনীয় গ্রুপ <span className="text-[#DC2626]">*</span></label>
                      <select 
                        value={newRequestForm.blood_group}
                        onChange={(e) => setNewRequestForm({ ...newRequestForm, blood_group: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-hidden"
                      >
                        {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase mb-1">তারিখ <span className="text-[#DC2626]">*</span></label>
                      <input 
                        type="date"
                        required
                        value={newRequestForm.required_date}
                        onChange={(e) => setNewRequestForm({ ...newRequestForm, required_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">হাসপাতাল ও ঠিকানা <span className="text-[#DC2626]">*</span></label>
                    <input 
                      type="text"
                      required
                      value={newRequestForm.hospital}
                      onChange={(e) => setNewRequestForm({ ...newRequestForm, hospital: e.target.value })}
                      placeholder="যেমন: ঢাকা মেডিকেল কলেজ হসপিটাল, কেবিন নম্বর ৪"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">জরুরি যোগাযোগের মোবাইল নম্বর <span className="text-[#DC2626]">*</span></label>
                    <input 
                      type="tel"
                      required
                      value={newRequestForm.contact_number}
                      onChange={(e) => setNewRequestForm({ ...newRequestForm, contact_number: e.target.value })}
                      placeholder="যেমন: ০১৭১১XXXXXX"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">অতিরিক্ত বিবরণ</label>
                    <textarea 
                      rows={3}
                      value={newRequestForm.details}
                      onChange={(e) => setNewRequestForm({ ...newRequestForm, details: e.target.value })}
                      placeholder="উদা: ২ ব্যাগ রক্ত প্লাজমা সহ প্রয়োজন, থ্যালাসেমিয়া রোগী।"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white resize-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 py-1">
                    <input 
                      type="checkbox"
                      id="form-is-emergency"
                      checked={newRequestForm.is_emergency}
                      onChange={(e) => setNewRequestForm({ ...newRequestForm, is_emergency: e.target.checked })}
                      className="rounded border-gray-300 text-[#DC2626] focus:ring-[#DC2626] h-4 w-4 cursor-pointer"
                    />
                    <label htmlFor="form-is-emergency" className="text-xs text-[#DC2626] font-extrabold select-none cursor-pointer">
                      এটি একটি জরুরি আবেদন (মার্কার অন করুন)
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold rounded-lg transition-all shadow-xs cursor-pointer"
                  >
                    আবেদন সাবমিট করুন
                  </button>
                </form>
              </div>

              {/* Right Column: Active Feed of requests */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-1.5 h-5 bg-[#DC2626] rounded-xs"></div>
                  <h3 className="text-lg font-bold text-gray-900">অনুমোদিত ও সক্রিয় আবেদনসমূহ (Approved List)</h3>
                </div>

                {bloodRequests.length === 0 ? (
                  <div className="bg-white p-12 text-center text-gray-400 rounded-xl border border-gray-200">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    কোন রক্তের অনুরোধ এই মুহূর্তে সক্রিয় নেই।
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bloodRequests.map((req) => (
                      <div 
                        key={req.id} 
                        className={`bg-white p-6 rounded-xl border shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${
                          req.is_emergency ? "border-l-4 border-l-[#DC2626] border-gray-200" : "border-gray-200"
                        }`}
                      >
                        <div className="md:col-span-2 text-center md:border-r border-gray-150 pr-2">
                          <span className="inline-block bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] text-2xl font-black rounded-lg px-4 py-2 min-w-[70px]">
                            {req.blood_group}
                          </span>
                        </div>

                        <div className="md:col-span-6 space-y-1.5 text-xs text-gray-600 font-semibold md:px-2">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="text-sm font-extrabold text-gray-900 line-clamp-1">{req.hospital}</h4>
                            {req.is_emergency && (
                              <span className="bg-[#DC2626] text-white text-[8px] uppercase tracking-wider font-extrabold px-1 rounded-sm">Emergency</span>
                            )}
                          </div>
                          <p>রোগী: <strong className="text-gray-800">{req.patient_name}</strong></p>
                          <p className="flex items-center space-x-1 text-[#DC2626]">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span>প্রয়োজনী তারিখ: <strong>{req.required_date}</strong></span>
                          </p>
                          {req.details && <p className="italic text-gray-500 font-light text-[11px]">"{req.details}"</p>}
                        </div>

                        <div className="md:col-span-4 text-right">
                          <a 
                            href={`tel:${req.contact_number}`}
                            className="inline-flex items-center justify-center space-x-2 w-full md:w-auto px-4 py-2.5 bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-all"
                          >
                            <Phone className="h-4 w-4" />
                            <span>যোগাযোগ: {req.contact_number}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ================= VIEW: REGISTRATION ================= */}
        {activeTab === "register" && (
          <div id="register-view" className="max-w-2xl mx-auto px-4 py-12">
            <div id="register-card" className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-[#DC2626] text-white p-6 text-center space-y-1.5">
                <Heart className="h-8 w-8 text-white stroke-2 mx-auto animate-pulse fill-white" />
                <h2 className="text-xl font-bold">রক্তদাতা নিবন্ধন ফর্ম (Donor Registration)</h2>
                <p className="text-xs text-red-50 font-light">আপনার গুরুত্বপূর্ণ ও সঠিক তথ্যাদি দিয়ে মানবতার অগ্রযাত্রায় যুক্ত থাকুন</p>
              </div>

              <form onSubmit={handleRegister} className="p-6 sm:p-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">পূর্ণ নাম <span className="text-red-500">*</span></label>
                    <input 
                      type="text"
                      required
                      value={registerForm.name}
                      onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                      placeholder="উদা: মোঃ আরিফুল ইসলাম"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">মোবাইল নম্বর <span className="text-red-500">*</span></label>
                    <input 
                      type="tel"
                      required
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                      placeholder="০১৭১২৩৪৫৬৭৮"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">রক্তের গ্রুপ <span className="text-red-500">*</span></label>
                    <select 
                      value={registerForm.blood_group}
                      onChange={(e) => setRegisterForm({ ...registerForm, blood_group: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    >
                      {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">লিঙ্গ <span className="text-red-500">*</span></label>
                    <select 
                      value={registerForm.gender}
                      onChange={(e) => setRegisterForm({ ...registerForm, gender: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    >
                      <option value="পুরুষ">পুরুষ</option>
                      <option value="মহিলা">মহিলা</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">জেলা <span className="text-red-500">*</span></label>
                    <select 
                      required
                      value={registerForm.district}
                      onChange={(e) => setRegisterForm({ ...registerForm, district: e.target.value, upazila: "" })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                    >
                      <option value="">নির্বাচন করুন</option>
                      {bangladeshData.map(division => (
                        <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                          {division.districts.map(dst => (
                            <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">উপজেলা / থানা <span className="text-red-500">*</span></label>
                    <select 
                      required
                      value={registerForm.upazila}
                      onChange={(e) => setRegisterForm({ ...registerForm, upazila: e.target.value })}
                      disabled={!registerForm.district}
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white disabled:opacity-60"
                    >
                      <option value="">নির্বাচন করুন</option>
                      {registerForm.district ? (
                        bangladeshData
                          .flatMap(div => div.districts)
                          .find(d => d.bn === registerForm.district)
                          ?.upazilas.map(up => (
                            <option key={up.bn} value={up.bn}>{up.bn}</option>
                          ))
                      ) : (
                        <option value="" disabled>প্রথমে জেলা নির্বাচন করুন</option>
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">সর্বশেষ রক্তদানের তারিখ</label>
                    <input 
                      type="date"
                      value={registerForm.last_donation_date}
                      onChange={(e) => setRegisterForm({ ...registerForm, last_donation_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                    <span className="text-[10px] text-gray-500">আগে কখনো রক্ত না দিলে ফাঁকা রাখুন</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">ইমেইল ঠিকানা</label>
                    <input 
                      type="email"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      placeholder="arif@gmail.com"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">নিরাপদ লগইন পাসওয়ার্ড <span className="text-red-500">*</span></label>
                  <input 
                    type="password"
                    required
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    placeholder="পাসওয়ার্ড নির্ধারণ করুন"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                  />
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <span className="text-xs text-gray-600 font-medium">ইতিমধ্যে মেম্বারশিপ অ্যাকাউন্ট আছে? <a onClick={() => setActiveTab("login")} className="text-red-650 hover:underline cursor-pointer font-bold">লগইন করুন</a></span>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold rounded-lg transition-all shadow-md cursor-pointer"
                  >
                    নিবন্ধন সম্পন্ন করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= VIEW: LOGIN ================= */}
        {activeTab === "login" && (
          <div id="login-view" className="max-w-md mx-auto px-4 py-20">
            <div id="login-card" className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="bg-[#1E293B] text-white p-6 text-center space-y-1">
                <Lock className="h-8 w-8 text-[#DC2626] mx-auto mb-2" />
                <h2 className="text-xl font-bold text-slate-100">মেম্বার ও এডমিন লগইন</h2>
                <p className="text-xs text-slate-400 font-light">আপনার রেজিস্টার্ড মোবাইল নম্বর দিয়ে প্রবেশ করুন</p>
              </div>

              <form onSubmit={handleLogin} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">আপনার মোবাইল নম্বর</label>
                  <input 
                    type="tel"
                    required
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    placeholder="উদা: ০১৭১২XXXXXX"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">লগইন পাসওয়ার্ড</label>
                  <input 
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড লিখুন"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold rounded-lg text-sm transition-all shadow-sm cursor-pointer"
                >
                  লগইন করুন
                </button>

                <div className="pt-3 text-center text-xs text-gray-600">
                  <span>নতুন রক্তদাতা মেম্বার? </span>
                  <a onClick={() => setActiveTab("register")} className="text-red-600 hover:underline font-bold cursor-pointer">এখানে রেজিস্ট্রেশন করুন</a>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= VIEW: DONOR USER DASHBOARD ================= */}
        {activeTab === "dashboard" && currentUser && (
          <div id="dashboard-view" className="max-w-4xl mx-auto px-4 py-8 space-y-8">
            <div className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-200 pb-4">
              <div className="flex items-center space-x-3 mb-4 sm:mb-0">
                <div className="bg-red-50 p-2.5 rounded-xl text-red-650">
                  <UserIcon className="h-8 w-8 text-[#DC2626]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{currentUser.name} (রক্তদাতা ড্যাশবোর্ড)</h2>
                  <p className="text-xs text-gray-500">আপনার ব্যক্তিগত প্রোফাইল ও রক্তদানের সময়সূচি নিয়ন্ত্রণ করুন</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 border border-red-300 hover:bg-rose-50 text-[#DC2626] text-xs font-bold rounded-lg transition-all"
              >
                লগআউট
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column Status Panel */}
              <div className="space-y-6">
                <div className="bg-[#1E293B] text-white p-6 rounded-xl space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">রক্তের গ্রুপ</span>
                    <span className="block text-4xl font-extrabold text-[#DC2626] leading-none mb-1">
                      {currentUser.blood_group}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">নিবন্ধিত মোবাইল</span>
                    <span className="block text-sm font-semibold">{currentUser.phone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">লোকেশন নোড</span>
                    <span className="block text-sm font-semibold">{currentUser.upazila}, {currentUser.district}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">রক্তগ্রহীতার জন্য স্থিতি</span>
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-[#ffffff10] text-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                      <span className="font-semibold text-slate-200">সক্রিয় ও অনুসন্ধানে দৃশ্যমান</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl text-xs text-[#7F1D1D] leading-relaxed">
                  <span className="font-extrabold block mb-1 text-sm text-[#991B1B]">রক্তদানের নিয়মাবলী:</span>
                  প্রতি চার মাস বা ৯০ দিন পর পর সুস্থ নারীরা ও পুরুষেরা নিরাপদভাবে রক্ত উৎসর্গ করতে পারেন। রক্তদানের তারিখ পরিবর্তন করার জন্য ডানদিকের ফর্মে আপডেট করুন।
                </div>
              </div>

              {/* Edit Details Forms */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-xs border border-gray-200 p-6 md:p-8">
                <h3 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2 mb-4">প্রোফাইলের তথ্যাদি সংশোধন করুন</h3>
                
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">সম্পূর্ণ নাম</label>
                      <input 
                        type="text"
                        value={dashboardForm.name}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">রক্তের গ্রুপ</label>
                      <select 
                        value={dashboardForm.blood_group}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, blood_group: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-hidden"
                      >
                        {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">মোবাইল নম্বর (লগইন ইউজার)</label>
                      <input 
                        type="tel"
                        value={dashboardForm.phone}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">ইমেইল ঠিকানা</label>
                      <input 
                        type="email"
                        value={dashboardForm.email}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, email: e.target.value })}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">জেলা</label>
                      <select 
                        value={dashboardForm.district}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, district: e.target.value, upazila: "" })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                      >
                        <option value="">নির্বাচন করুন</option>
                        {bangladeshData.map(division => (
                          <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                            {division.districts.map(dst => (
                              <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">উপজেলা / থানা</label>
                      <select 
                        value={dashboardForm.upazila}
                        onChange={(e) => setDashboardForm({ ...dashboardForm, upazila: e.target.value })}
                        disabled={!dashboardForm.district}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden focus:bg-white disabled:opacity-60"
                      >
                        <option value="">নির্বাচন করুন</option>
                        {dashboardForm.district ? (
                          bangladeshData
                            .flatMap(div => div.districts)
                            .find(d => d.bn === dashboardForm.district)
                            ?.upazilas.map(up => (
                              <option key={up.bn} value={up.bn}>{up.bn}</option>
                            ))
                        ) : (
                          <option value="" disabled>প্রথমে জেলা নির্বাচন করুন</option>
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">সর্বশেষ রক্তদানের তারিখ (নিরাপদ ব্যবধান পরিমাপের জন্য)</label>
                    <input 
                      type="date"
                      value={dashboardForm.last_donation_date === "নেই" ? "" : dashboardForm.last_donation_date}
                      onChange={(e) => setDashboardForm({ ...dashboardForm, last_donation_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>

                  <div className="pt-2 text-right">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
                    >
                      আপডেট করুন
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* ================= VIEW: ADMIN CONTROL PANEL ================= */}
        {activeTab === "admin" && currentUser?.role === "admin" && (
          <div id="admin-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            
            {/* Admin Header Grid */}
            <div className="bg-white border-b-2 border-[#DC2626] rounded-xl p-5 shadow-xs flex flex-col md:flex-row justify-between items-center bg-radial">
              <div className="flex items-center space-x-3 text-[#DC2626] mb-4 md:mb-0">
                <ShieldAlert className="h-10 w-10 text-[#DC2626]" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight select-none">BDMS বাংলাদেশ - সুপেরিয়র ককপিট</h2>
                  <p className="text-xs text-gray-550 font-medium">সম্পূর্ণ সিস্টেম প্রশাসন, রক্তদাতা নিয়ন্ত্রণ এবং পরিসংখ্যান ও পর্যবেক্ষণ উইন্ডো</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 font-mono">লগইন রোল: <b>ADMINISTRATOR</b></span>
                <button 
                  onClick={handleLogout}
                  className="px-4 py-1.5 border border-gray-350 hover:bg-gray-100 text-gray-700 text-xs font-black rounded-lg transition-all"
                >
                  লগআউট
                </button>
              </div>
            </div>

            {/* Admin Sub Navigation Menu */}
            <div className="border-[#E2E8F0] border bg-white rounded-lg p-2 flex flex-wrap gap-2">
              {[
                { id: "stats", label: "সিস্টেম গ্রাফ ও পরিসংখ্যান", icon: BarChart2 },
                { id: "donors", label: "রক্তদাতা মেম্বারশিপ তালিকা", icon: Users },
                { id: "requests", label: "রক্তের অনুরোধ অনুমোদন", icon: FileText },
                { id: "locations", label: "জেলা/উপজেলা নোড তালিকা", icon: MapPin },
                { id: "notices", label: "নোটিশ বোর্ড ও পপআপ এলার্ট", icon: Info },
                { id: "contacts", label: "ভিজিটর যোগাযোগ বার্তা", icon: MessageSquare },
              ].map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setAdminSubTab(sub.id as any)}
                    className={`flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      adminSubTab === sub.id
                        ? "bg-[#DC2626] text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sub-tab 1: Stats & Graphs Overview */}
            {adminSubTab === "stats" && (
              <div className="space-y-6">
                
                {/* Stats cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl shadow-xs border border-gray-250 p-5">
                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">মোট রক্তদাতা সদস্য</span>
                    <span className="block text-3xl font-extrabold text-gray-900 mt-1">{adminStats?.totalDonors ?? adminDonors.length} জন</span>
                  </div>
                  <div className="bg-white rounded-xl shadow-xs border border-gray-250 p-5">
                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">সক্রিয় সদস্য (Active)</span>
                    <span className="block text-3xl font-extrabold text-green-700 mt-1">{adminStats?.activeDonors ?? adminDonors.filter(d=>d.status==="active").length} জন</span>
                  </div>
                  <div className="bg-white rounded-xl shadow-xs border border-gray-250 p-5">
                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">অনুমোদনহীন অনুরোধ</span>
                    <span className="block text-3xl font-extrabold text-[#DC2626] mt-1">{adminStats?.pendingRequests ?? adminRequests.filter(r=>r.status==="pending").length} টি</span>
                  </div>
                  <div className="bg-white rounded-xl shadow-xs border border-gray-250 p-5">
                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">মোট রক্তের অনুরোধ</span>
                    <span className="block text-3xl font-extrabold text-slate-800 mt-1">{adminStats?.totalBloodRequests ?? adminRequests.length} টি</span>
                  </div>
                </div>

                {/* Live Recharts Diagrams */}
                {analyticsData && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Bar Chart group demand */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200">
                      <h3 className="text-sm font-bold text-gray-800 mb-4 border-b border-gray-100 pb-1 flex items-center space-x-1">
                        <Droplet className="h-4 w-4 text-[#DC2626]" />
                        <span>প্রয়োজনীয় রক্তের গ্রুপ চাহিদা ট্রেন্ড (চাহিদা বন্টন)</span>
                      </h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analyticsData.bloodGroupData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#DC2626" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Active trend monthly */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200">
                      <h3 className="text-sm font-bold text-gray-800 mb-4 border-b border-gray-100 pb-1 flex items-center space-x-1">
                        <BarChart2 className="h-4 w-4 text-emerald-600" />
                        <span>রক্তদানের মাসিক ট্রেন্ড এবং অনুমোদনকৃত স্থানান্তর সমূহ</span>
                      </h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analyticsData.monthlyDonationData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="donations" fill="#1E293B" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 2: Donor Management */}
            {adminSubTab === "donors" && (
              <div className="space-y-6">
                
                {/* Master Grid: List on Left, Direct Add on Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Column Donor Table */}
                  <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <h3 className="text-sm font-bold text-gray-900">রক্তদাতা সদস্য তালিকা সংশোধন উইন্ডো</h3>
                      <span className="text-xs bg-red-50 text-red-700 px-2.5 py-0.5 rounded-full font-bold">মোট: {adminDonors.length} জন</span>
                    </div>

                    {/* Direct Search Bar */}
                    <div className="flex items-center space-x-3">
                      <input 
                        type="text"
                        placeholder="নাম অথবা রক্তের গ্রুপ বা জেলা দিয়ে মেম্বার খুঁজুন..."
                        id="admin-member-search-bar"
                        onChange={(e) => {
                          const val = e.target.value.toLowerCase();
                          let clone = [...publicDonors];
                          if (val) {
                            clone = clone.filter(d => 
                              d.name.toLowerCase().includes(val) || 
                              d.blood_group.toLowerCase().includes(val) ||
                              d.district.toLowerCase().includes(val)
                            );
                            setAdminDonors(clone);
                          } else {
                            fetchAdminDonors();
                          }
                        }}
                        className="flex-grow px-3.5 py-2.5 border border-gray-300 rounded-lg text-xs bg-gray-50 outline-hidden"
                      />
                    </div>

                    {/* Inline Form to Edit Row */}
                    {editingDonorId && editingDonorForm && (
                      <form onSubmit={submitEditDonor} className="bg-amber-50/55 p-4 rounded-xl border border-amber-300 space-y-3">
                        <p className="text-xs font-bold text-amber-800">রক্তদাতার বিবরণ সম্পাদনা করুন (Id: {editingDonorId})</p>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                          <input 
                            type="text" 
                            required
                            placeholder="নাম"
                            value={editingDonorForm.name}
                            onChange={(e) => setEditingDonorForm({ ...editingDonorForm, name: e.target.value })}
                            className="bg-white border rounded px-2.5 py-1.5 text-xs outline-hidden"
                          />
                          <select 
                            value={editingDonorForm.blood_group}
                            onChange={(e) => setEditingDonorForm({ ...editingDonorForm, blood_group: e.target.value })}
                            className="bg-white border rounded px-2 py-1.5 text-xs outline-hidden text-gray-800 font-bold"
                          >
                            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                          <input 
                            type="tel" 
                            required
                            placeholder="মোবাইল"
                            value={editingDonorForm.phone}
                            onChange={(e) => setEditingDonorForm({ ...editingDonorForm, phone: e.target.value })}
                            className="bg-white border rounded px-2.5 py-1.5 text-xs outline-hidden"
                          />
                          <select 
                            required
                            value={editingDonorForm.district}
                            onChange={(e) => setEditingDonorForm({ ...editingDonorForm, district: e.target.value, upazila: "" })}
                            className="bg-white border border-gray-300 rounded px-2 py-1.5 text-xs text-gray-800 outline-hidden"
                          >
                            <option value="">জেলা</option>
                            {bangladeshData.map(division => (
                              <optgroup key={division.bn} label={`${division.bn} বিভাগ`}>
                                {division.districts.map(dst => (
                                  <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <select 
                            required
                            value={editingDonorForm.upazila}
                            onChange={(e) => setEditingDonorForm({ ...editingDonorForm, upazila: e.target.value })}
                            disabled={!editingDonorForm.district}
                            className="bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-800 outline-hidden disabled:opacity-60"
                          >
                            <option value="">উপজেলা</option>
                            {editingDonorForm.district ? (
                              bangladeshData
                                .flatMap(div => div.districts)
                                .find(d => d.bn === editingDonorForm.district)
                                ?.upazilas.map(up => (
                                  <option key={up.bn} value={up.bn}>{up.bn}</option>
                                ))
                            ) : (
                              <option value="" disabled>প্রথমে জেলা</option>
                            )}
                          </select>
                        </div>
                        <div className="flex justify-end space-x-2">
                          <button 
                            type="button" 
                            onClick={() => { setEditingDonorId(null); setEditingDonorForm(null); }}
                            className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-xs"
                          >
                            বাতিল
                          </button>
                          <button 
                            type="submit" 
                            className="px-3 py-1 bg-[#DC2626] text-white rounded text-xs font-bold"
                          >
                            হালনাগাদ সেভ
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Table View */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-gray-100 border-b border-gray-200 text-gray-700">
                            <th className="p-3">নাম</th>
                            <th className="p-3">রক্তের গ্রুপ</th>
                            <th className="p-3">মোবাইল</th>
                            <th className="p-3">ঠিকানা</th>
                            <th className="p-3 text-center">স্ট্যাটাস</th>
                            <th className="p-3 text-right">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {adminDonors.map((donor) => (
                            <tr key={donor.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3 font-semibold text-gray-900">{donor.name}</td>
                              <td className="p-3">
                                <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded font-extrabold">
                                  {donor.blood_group}
                                </span>
                              </td>
                              <td className="p-3 font-mono">{donor.phone}</td>
                              <td className="p-3 text-gray-600 font-semibold">{donor.upazila}, {donor.district}</td>
                              <td className="p-3 text-center">
                                <span className={`inline-block px-2 py-0.5 rounded-sm font-extrabold text-[10px] ${
                                  donor.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}>
                                  {donor.status === "active" ? "সক্রিয়" : "ব্লকড"}
                                </span>
                              </td>
                              <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                <button 
                                  onClick={() => handleToggleMember(donor.id)}
                                  className="text-[10px] font-bold px-2 py-1 bg-gray-200 text-gray-700 hover:bg-gray-300 rounded"
                                >
                                  {donor.status === "active" ? "ব্লক করুন" : "আনব্লক"}
                                </button>
                                <button 
                                  onClick={() => loadEditDonorForm(donor)}
                                  className="text-[10px] font-bold px-2 py-1 bg-[#1E293B] text-white hover:bg-slate-800 rounded"
                                >
                                  এডিট
                                </button>
                                <button 
                                  onClick={() => handleDeleteDonor(donor.id)}
                                  className="text-[10px] font-bold px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded"
                                >
                                  মুছুন
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right Column Direct Add Member Form */}
                  <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                    <div className="pb-2 border-b border-gray-100 flex items-center space-x-2">
                      <UserPlus className="h-4 w-4 text-[#DC2626]" />
                      <h4 className="text-sm font-bold text-gray-900">তাত্ক্ষণিক মেম্বার যুক্ত করার ফর্ম</h4>
                    </div>

                    <form onSubmit={handleAdminAddNewDonor} className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">সদস্যের নাম</label>
                        <input 
                          type="text" 
                          required
                          value={adminNewDonor.name}
                          onChange={(e) => setAdminNewDonor({ ...adminNewDonor, name: e.target.value })}
                          className="w-full text-xs px-2.5 py-2 border rounded-lg bg-gray-50 text-gray-800 outline-hidden"
                          placeholder="উদা: মোঃ আকাশ"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">রক্তের গ্রুপ</label>
                          <select 
                            value={adminNewDonor.blood_group}
                            onChange={(e) => setAdminNewDonor({ ...adminNewDonor, blood_group: e.target.value })}
                            className="w-full text-xs px-2 py-2 border rounded bg-gray-50 outline-hidden"
                          >
                            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">লিঙ্গ</label>
                          <select 
                            value={adminNewDonor.gender}
                            onChange={(e) => setAdminNewDonor({ ...adminNewDonor, gender: e.target.value })}
                            className="w-full text-xs px-2 py-2 border rounded bg-gray-50 outline-hidden"
                          >
                            <option value="পুরুষ">পুরুষ</option>
                            <option value="মহিলা">মহিলা</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">মোবাইল নম্বর</label>
                        <input 
                          type="tel" 
                          required
                          value={adminNewDonor.phone}
                          onChange={(e) => setAdminNewDonor({ ...adminNewDonor, phone: e.target.value })}
                          className="w-full text-xs px-2.5 py-2 border rounded-lg bg-gray-50 text-gray-800 outline-hidden"
                          placeholder="০১৭...X"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">জেলা</label>
                          <select 
                            value={adminNewDonor.district}
                            onChange={(e) => setAdminNewDonor({ ...adminNewDonor, district: e.target.value, upazila: "" })}
                            className="w-full text-xs px-2 py-2 border rounded bg-gray-50 outline-hidden focus:bg-white"
                          >
                            <option value="">বাছাই করুন</option>
                            {bangladeshData.map(division => (
                              <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                                {division.districts.map(dst => (
                                  <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">উপজেলা</label>
                          <select 
                            required
                            value={adminNewDonor.upazila}
                            onChange={(e) => setAdminNewDonor({ ...adminNewDonor, upazila: e.target.value })}
                            disabled={!adminNewDonor.district}
                            className="w-full text-xs px-2 py-2 border rounded bg-gray-50 text-gray-800 outline-hidden focus:bg-white disabled:opacity-60"
                          >
                            <option value="">বাছাই করুন</option>
                            {adminNewDonor.district ? (
                              bangladeshData
                                .flatMap(div => div.districts)
                                .find(d => d.bn === adminNewDonor.district)
                                ?.upazilas.map(up => (
                                  <option key={up.bn} value={up.bn}>{up.bn}</option>
                                ))
                            ) : (
                              <option value="" disabled>প্রথমে জেলা</option>
                            )}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">পাসওয়ার্ড নির্ধারণ</label>
                        <input 
                          type="password" 
                          value={adminNewDonor.password}
                          onChange={(e) => setAdminNewDonor({ ...adminNewDonor, password: e.target.value })}
                          className="w-full text-xs px-2.5 py-2 border rounded-lg bg-gray-50 text-gray-800 outline-hidden"
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="w-full py-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
                      >
                        রক্তদাতা তৈরি করুন
                      </button>
                    </form>
                  </div>

                </div>

              </div>
            )}

            {/* Sub-tab 3: Blood Request Management */}
            {adminSubTab === "requests" && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="pb-2 border-b border-gray-150 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-905">রক্তের অনুরোধ অনুমোদন ও ট্যাগ ম্যানেজমেন্ট</h3>
                  <span className="text-xs bg-[#1E293B] text-white px-3 py-1 rounded font-mono font-bold">অনুরোধ: {adminRequests.length} টি</span>
                </div>

                {adminRequests.length === 0 ? (
                  <div className="p-12 text-center text-gray-400">
                    কোন অনুরোধ জমা নেই।
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-gray-150 border-b border-gray-200 text-gray-700">
                          <th className="p-3">রোগী ও রক্ত গ্রুপ</th>
                          <th className="p-3">হাসপাতাল ঠিকানা</th>
                          <th className="p-3">মোবাইল</th>
                          <th className="p-3">প্রয়োজনীয় তারিখ</th>
                          <th className="p-3 text-center">জরুরি?</th>
                          <th className="p-3 text-center">স্ট্যাটাস</th>
                          <th className="p-3 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {adminRequests.map((req) => (
                          <tr key={req.id} className="hover:bg-gray-50">
                            <td className="p-3">
                              <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded font-extrabold mr-2 select-none">{req.blood_group}</span>
                              <span className="font-bold">{req.patient_name}</span>
                            </td>
                            <td className="p-3 max-w-[150px] truncate">{req.hospital}</td>
                            <td className="p-3 font-mono">{req.contact_number}</td>
                            <td className="p-3 font-semibold">{req.required_date}</td>
                            <td className="p-3 text-center">
                              <button 
                                onClick={() => handleApproveRequest(req.id, req.status, !req.is_emergency)}
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                  req.is_emergency ? "bg-red-650 text-white" : "bg-gray-200 text-gray-700"
                                }`}
                              >
                                {req.is_emergency ? "জরুরি" : "সাধারণ"}
                              </button>
                            </td>
                            <td className="p-3 text-center">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                                req.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-yellow-800 animate-pulse"
                              }`}>
                                {req.status === "approved" ? "অনুমোদিত" : "অপেক্ষমান"}
                              </span>
                            </td>
                            <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                              {req.status === "pending" && (
                                <button 
                                  onClick={() => handleApproveRequest(req.id, "approved", req.is_emergency)}
                                  className="text-[10px] font-bold px-2 py-1 bg-emerald-600 text-white hover:bg-emerald-700 rounded transition-all cursor-pointer"
                                >
                                  অনুমোদন করুন
                                </button>
                              )}
                              <button 
                                onClick={() => handleDeleteRequest(req.id)}
                                className="text-[10px] font-bold px-2 py-1 bg-red-150 text-red-700 hover:bg-red-200 rounded transition"
                              >
                                ডিলিট
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 4: Location Management */}
            {adminSubTab === "locations" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Available Districts and Upazilas */}
                <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                  <div className="pb-2 border-b border-gray-100">
                    <h3 className="text-sm font-bold text-gray-900">ডাটাবেজে উপলব্ধ ভৌগোলিক সীমানা নোড সমূহ</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {adminLocations.map((loc) => (
                      <div key={loc.id} className="bg-gray-50 border border-gray-200 p-3 rounded-lg flex items-center justify-between">
                        <div className="text-xs">
                          <p className="font-bold text-gray-900">{loc.district}</p>
                          <p className="text-gray-500 font-light">{loc.upazila}</p>
                        </div>
                        <button 
                          onClick={() => handleDeleteLocationAdmin(loc.id)}
                          className="p-1 text-gray-400 hover:text-red-750 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add new Location Node form */}
                <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                  <div className="pb-2 border-b border-gray-100">
                    <h3 className="text-sm font-bold text-gray-900">নতুন সীমানা নোড যুক্ত করুন</h3>
                  </div>

                  <form onSubmit={handleAddLocationAdmin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase mb-1">অঞ্চলের জেলা</label>
                      <select 
                        required
                        value={adminNewLocation.district}
                        onChange={(e) => setAdminNewLocation({ ...adminNewLocation, district: e.target.value })}
                        className="w-full text-xs px-2 py-2 border rounded bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                      >
                        <option value="">নির্বাচন করুন</option>
                        {bangladeshData.map(division => (
                          <optgroup key={division.bn} label={`-- ${division.bn} বিভাগ --`}>
                            {division.districts.map(dst => (
                              <option key={dst.bn} value={dst.bn}>{dst.bn}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase mb-1">অঞ্চলের উপজেলা</label>
                      <input 
                        type="text"
                        required
                        value={adminNewLocation.upazila}
                        onChange={(e) => setAdminNewLocation({ ...adminNewLocation, upazila: e.target.value })}
                        placeholder="যেমন: Aminbazar"
                        className="w-full text-xs px-2.5 py-2 border rounded bg-gray-50 text-gray-800 outline-hidden"
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      className="w-full py-2 bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-xs rounded transition-all cursor-pointer"
                    >
                      যুক্ত করুন
                    </button>
                  </form>
                </div>

              </div>
            )}

            {/* Sub-tab 5: Notice Settings configuration */}
            {adminSubTab === "notices" && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl mx-auto space-y-6">
                <div className="pb-2 border-b border-gray-150 flex items-center space-x-2">
                  <Info className="h-5 w-5 text-[#DC2626]" />
                  <h3 className="text-base font-bold text-[#1E293B]">সিস্টেম নোটিশ বোর্ড ও পপআপ এলার্ট বার্তা কনফিগারেশন</h3>
                </div>

                <form onSubmit={handleSaveNotices} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">হেডলাইন স্ক্রলিং নোটিশ (Banner Ticker Alert)</label>
                    <textarea 
                      rows={2}
                      value={adminNoticesForm.banner_message}
                      onChange={(e) => setAdminNoticesForm({ ...adminNoticesForm, banner_message: e.target.value })}
                      placeholder="হেডার ব্যানারে এই টেক্সটটি ডান থেকে বামে স্ক্রোল হবে..."
                      className="w-full text-sm px-3.5 py-2 border bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">হোমপেজ সতর্কতা নোটিশ পপ-আপ বার্তা (Home Alert Popup)</label>
                    <textarea 
                      rows={3}
                      value={adminNoticesForm.popup_message}
                      onChange={(e) => setAdminNoticesForm({ ...adminNoticesForm, popup_message: e.target.value })}
                      placeholder="হোমে নতুন ভিজিটরের সামনে এই টেক্সট সম্বলিত বক্স খোলার অনুরোধ করা হবে..."
                      className="w-full text-sm px-3.5 py-2 border bg-gray-50 text-gray-800 outline-hidden focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">যাচাইকরণ নিরাপত্তা সতর্কতা (Security advice box)</label>
                    <textarea 
                      rows={2}
                      value={adminNoticesForm.emergency_notice}
                      onChange={(e) => setAdminNoticesForm({ ...adminNoticesForm, emergency_notice: e.target.value })}
                      className="w-full text-sm px-3.5 py-2 border bg-gray-50 text-gray-800 outline-hidden"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs rounded transition-all shadow-xs cursor-pointer"
                  >
                    সেভ ও আপডেট করুন
                  </button>
                </form>
              </div>
            )}

            {/* Sub-tab 6: Contact Inquiries Messages */}
            {adminSubTab === "contacts" && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="pb-2 border-b border-gray-150">
                  <h3 className="text-sm font-bold text-gray-900">ভিজিটরদের কাছ থেকে পাঠানো বার্তার তালিকা</h3>
                </div>

                {adminContacts.length === 0 ? (
                  <div className="p-12 text-center text-gray-400">
                    কোন বার্তা এখনো পাওয়া যায়নি।
                  </div>
                ) : (
                  <div className="space-y-4">
                    {adminContacts.map((msg) => (
                      <div key={msg.id} className="bg-gray-50 p-4 border border-gray-200 rounded-lg space-y-2">
                        <div className="flex justify-between items-start text-xs">
                          <div>
                            <span className="font-extrabold text-[#1E293B] block">{msg.name}</span>
                            <span className="text-[10px] text-gray-500">মোবাইল: {msg.phone} | ইমেল: {msg.email || "নেই"}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">{msg.created_at}</span>
                        </div>

                        <p className="text-xs text-gray-700 leading-relaxed bg-white p-3 rounded border border-gray-100 font-semibold italic">
                          " {msg.message} "
                        </p>

                        {msg.reply ? (
                          <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded border border-emerald-200">
                            <strong>সিস্টেম এডমিন রিপ্লাই:</strong> {msg.reply}
                          </div>
                        ) : replyMessageId === msg.id ? (
                          <div className="space-y-2 pt-2 border-t border-gray-200">
                            <textarea 
                              rows={2}
                              value={adminReplyText}
                              onChange={(e) => setAdminReplyText(e.target.value)}
                              placeholder="আপনার উত্তর লিখুন..."
                              className="w-full text-xs p-2 border bg-white focus:outline-hidden"
                            />
                            <div className="flex justify-end space-x-2">
                              <button 
                                onClick={() => setReplyMessageId(null)}
                                className="px-2.5 py-1 bg-gray-300 rounded text-[10px]"
                              >
                                বাতিল
                              </button>
                              <button 
                                onClick={() => handleSendReply(msg.id)}
                                className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold"
                              >
                                রিপ্লাই পাঠান
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-right">
                            <button 
                              onClick={() => { setReplyMessageId(msg.id); setAdminReplyText(""); }}
                              className="px-2.5 py-1 bg-[#1E293B] text-white hover:bg-slate-800 rounded text-[10px] font-bold"
                            >
                              উত্তর দিন (Reply)
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* Footer Element */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}
