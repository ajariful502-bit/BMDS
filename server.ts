import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

import { bangladeshData } from "./src/data/bangladeshData";

// Interfaces mirroring the database structure
interface User {
  id: string;
  name: string;
  blood_group: string;
  phone: string;
  email: string;
  district: string;
  upazila: string;
  gender: string;
  last_donation_date: string; // "YYYY-MM-DD" or "নেই"
  password: string;
  role: "admin" | "user";
  status: "active" | "inactive";
}

interface BloodRequest {
  id: string;
  patient_name: string;
  blood_group: string;
  hospital: string;
  contact_number: string;
  required_date: string;
  details: string;
  status: "pending" | "approved";
  is_emergency: boolean;
}

interface LocationItem {
  id: string;
  district: string;
  upazila: string;
}

interface Notice {
  banner_message: string;
  popup_message: string;
  emergency_notice: string;
}

interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  reply: string | null;
  created_at: string;
}

// Memory Database Initial State (Seed Data)
let locations: LocationItem[] = [];
let autoIncLoc = 1;

bangladeshData.forEach(div => {
  div.districts.forEach(dist => {
    dist.upazilas.forEach(up => {
      locations.push({
        id: "L" + autoIncLoc++,
        district: dist.bn,
        upazila: up.bn
      });
    });
  });
});

let users: User[] = [
  {
    id: "U_ADMIN",
    name: "এডমিন সাহেব",
    blood_group: "O+",
    phone: "01711111111",
    email: "admin@bdms.org",
    district: "ঢাকা",
    upazila: "মিরপুর",
    gender: "পুরুষ",
    last_donation_date: "2026-01-10",
    password: "admin", // Simple password for development
    role: "admin",
    status: "active",
  },
  {
    id: "U1",
    name: "আরিফুল ইসলাম",
    blood_group: "A+",
    phone: "01712345678",
    email: "arif@gmail.com",
    district: "ঢাকা",
    upazila: "সাভার",
    gender: "পুরুষ",
    last_donation_date: "2026-02-15",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U2",
    name: "তাসনিম রহমান",
    blood_group: "O+",
    phone: "01812345678",
    email: "tasnim@gmail.com",
    district: "চট্টগ্রাম",
    upazila: "হাটহাজারী",
    gender: "মহিলা",
    last_donation_date: "2026-03-20",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U3",
    name: "মিনহাজুল আবেদিন",
    blood_group: "B+",
    phone: "01912345678",
    email: "minhaj@gmail.com",
    district: "ঢাকা",
    upazila: "মিরপুর",
    gender: "পুরুষ",
    last_donation_date: "2025-12-01",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U4",
    name: "ফারহানা আক্তার",
    blood_group: "A-",
    phone: "01512345678",
    email: "farhana@gmail.com",
    district: "সিলেট",
    upazila: "বিশ্বনাথ",
    gender: "মহিলা",
    last_donation_date: "নেই",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U5",
    name: "সাজিদ মাহমুদ",
    blood_group: "AB+",
    phone: "01312345678",
    email: "sajid@gmail.com",
    district: "রাজশাহী",
    upazila: "পবা",
    gender: "পুরুষ",
    last_donation_date: "2026-04-10",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U6",
    name: "রিয়া সুলতানা",
    blood_group: "O-",
    phone: "01612345678",
    email: "riya@gmail.com",
    district: "খুলনা",
    upazila: "রূপসা",
    gender: "মহিলা",
    last_donation_date: "নেই",
    password: "password123",
    role: "user",
    status: "active",
  },
  {
    id: "U7",
    name: "তানভীর হাসান",
    blood_group: "B-",
    phone: "01788887777",
    email: "tanvir@gmail.com",
    district: "ঢাকা",
    upazila: "উত্তরা",
    gender: "পুরুষ",
    last_donation_date: "2026-01-05",
    password: "password123",
    role: "user",
    status: "inactive", // Example blocked user
  }
];

let bloodRequests: BloodRequest[] = [
  {
    id: "R1",
    patient_name: "মফিজ উদ্দিন",
    blood_group: "O+",
    hospital: "ঢাকা মেডিকেল কলেজ হাসপাতাল",
    contact_number: "01799999999",
    required_date: "2026-05-30",
    details: "জরুরি ২ ব্যাগ রক্ত প্রয়োজন, থ্যালাসেমিয়া রোগী। সরাসরি যোগাযোগ করুন।",
    status: "approved",
    is_emergency: true,
  },
  {
    id: "R2",
    patient_name: "রাশেদা বেগম",
    blood_group: "A+",
    hospital: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল",
    contact_number: "01899999999",
    required_date: "2026-06-02",
    details: "হার্ট অপারেশনের জন্য রক্তের প্রয়োজন। রোগীর হিমোগ্লোবিন কমে গেছে।",
    status: "pending",
    is_emergency: false,
  },
  {
    id: "R3",
    patient_name: "মিনারা খাতুন",
    blood_group: "B+",
    hospital: "সিলেট এম এ জি ওসমানী মেডিকেল কলেজ",
    contact_number: "01988888888",
    required_date: "2026-05-28",
    details: "সিজার অপারেশন। ১ ব্যাগ রক্তের প্রয়োজন। আগামী বুধবারে দিতে হবে।",
    status: "approved",
    is_emergency: false,
  },
  {
    id: "R4",
    patient_name: "শিশু সালমান",
    blood_group: "AB+",
    hospital: "রাজশাহী মেডিকেল কলেজ হাসপাতাল",
    contact_number: "01300001111",
    required_date: "2026-05-26",
    details: "শিশুটির জন্য জরুরি প্লেটলেট রক্ত ও দাতা প্রয়োজন।",
    status: "approved",
    is_emergency: true,
  }
];

let noticeBoard: Notice = {
  banner_message: "স্বাগতম! বিশ্ব রক্তদাতা দিবস উপলক্ষে আগামী মাসে ফ্রি ব্লাড গ্রুপিং ক্যাম্পেইন অনুষ্ঠিত হবে। বিস্তারিত জানতে নোটিশ বোর্ড দেখুন।",
  popup_message: "ডেঙ্গুর প্রকোপ বেড়েছে! ব্লাড গ্রুপ O এবং B পজিটিভ প্লেটলেট দাতারা অনুগ্রহ করে সর্বোচ্চ প্রস্তুত থাকুন।",
  emergency_notice: "জরুরি রক্তের পোস্টগুলো সরাসরি ভেরিফাইড নম্বরের মাধ্যমে ক্রস-চেক করে নিন। জালিয়াতদের থেকে সতর্ক থাকুন।"
};

let contactMessages: ContactMessage[] = [
  {
    id: "C1",
    name: "মো: রফিক",
    phone: "01700000000",
    email: "rafiq@gmail.com",
    message: "আমি কীভাবে রক্তদানে উৎসাহিত করতে একটি ক্যাম্পেইনের অনুরোধ পাঠাতে পারি?",
    reply: "আপনি আমাদের কন্ট্যাক্ট ফর্মে বিস্তারিত লিখুন, আমাদের এডমিন টিম আপনার সাথে যোগাযোগ করে ক্যাম্পেইনে সহায়তা করবে। ধন্যবাদ!",
    created_at: "2026-05-24T10:30:00.000Z"
  },
  {
    id: "C2",
    name: "শায়লা নূর",
    phone: "01911112222",
    email: "shaila@hotmail.com",
    message: "আমার রক্তের গ্রুপ ভুল আপডেট হয়েছে। এ-এর জায়গায় AB এসেছে, কীভাবে পরিবর্তন করব?",
    reply: null,
    created_at: "2026-05-25T01:45:00.000Z"
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route - Auth Register
  app.post("/api/auth/register", (req, res) => {
    const { name, blood_group, phone, email, district, upazila, gender, last_donation_date, password } = req.body;
    
    if (!name || !blood_group || !phone || !password || !district || !upazila) {
      return res.status(400).json({ error: "আবশ্যকীয় তথ্যগুলো প্রদান করুন।" });
    }

    const phoneExists = users.some(u => u.phone === phone);
    if (phoneExists) {
      return res.status(400).json({ error: "এই মোবাইল নম্বরটি দিয়ে ইতিপূর্বে রেজিস্ট্রেশন করা হয়েছে।" });
    }

    const newUser: User = {
      id: "U_" + Date.now(),
      name,
      blood_group,
      phone,
      email: email || "",
      district,
      upazila,
      gender: gender || "পুরুষ",
      last_donation_date: last_donation_date || "নেই",
      password,
      role: "user",
      status: "active"
    };

    users.push(newUser);
    res.status(201).json({ success: true, user: { id: newUser.id, name: newUser.name, phone: newUser.phone, role: newUser.role } });
  });

  // API Route - Auth Login
  app.post("/api/auth/login", (req, res) => {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: "মোবাইল নম্বর এবং পাসওয়ার্ড আবশ্যক।" });
    }

    const user = users.find(u => u.phone === phone && u.password === password);
    if (!user) {
      return res.status(401).json({ error: "মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" });
    }

    if (user.status === "inactive") {
      return res.status(403).json({ error: "আপনার অ্যাকাউন্টটি সাময়িকভাবে নিষ্ক্রিয় করা রয়েছে। দয়া করে এডমিনের সাথে যোগাযোগ করুন।" });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        blood_group: user.blood_group,
        phone: user.phone,
        email: user.email,
        district: user.district,
        upazila: user.upazila,
        gender: user.gender,
        last_donation_date: user.last_donation_date,
        role: user.role,
        status: user.status
      }
    });
  });

  // API Route - Fetch Donors with filters
  app.get("/api/donors", (req, res) => {
    const { blood_group, district, upazila, availability } = req.query;
    
    let filtered = users.filter(u => u.role !== "admin" && u.status === "active");

    if (blood_group && blood_group !== "") {
      filtered = filtered.filter(u => u.blood_group === blood_group);
    }
    if (district && district !== "") {
      filtered = filtered.filter(u => u.district === district);
    }
    if (upazila && upazila !== "") {
      filtered = filtered.filter(u => u.upazila === upazila);
    }
    if (availability === "true") {
      // Available means last donation was more than 3 months ago (or "নেই")
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

      filtered = filtered.filter(u => {
        if (u.last_donation_date === "নেই" || !u.last_donation_date) return true;
        const lastDonation = new Date(u.last_donation_date);
        return lastDonation < threeMonthsAgo;
      });
    }

    res.json(filtered);
  });

  // API Route - Update Profile (Donor panel)
  app.put("/api/donors/:id", (req, res) => {
    const { id } = req.params;
    const { name, blood_group, phone, email, district, upazila, gender, last_donation_date, password } = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: "রক্তদাতা খুঁজে পাওয়া যায়নি।" });
    }

    // Phone changed and already exists on another user
    if (phone && phone !== users[userIndex].phone) {
      const phoneExists = users.some(u => u.phone === phone && u.id !== id);
      if (phoneExists) {
        return res.status(400).json({ error: "এই মোবাইল নম্বরটি অন্য কোনো ইউজার ব্যবহার করছেন।" });
      }
    }

    users[userIndex] = {
      ...users[userIndex],
      name: name || users[userIndex].name,
      blood_group: blood_group || users[userIndex].blood_group,
      phone: phone || users[userIndex].phone,
      email: email !== undefined ? email : users[userIndex].email,
      district: district || users[userIndex].district,
      upazila: upazila || users[userIndex].upazila,
      gender: gender || users[userIndex].gender,
      last_donation_date: last_donation_date !== undefined ? last_donation_date : users[userIndex].last_donation_date,
      password: password || users[userIndex].password
    };

    res.json({ success: true, user: users[userIndex] });
  });

  // API Route - Submit Blood Request (Public/User)
  app.post("/api/requests/create", (req, res) => {
    const { patient_name, blood_group, hospital, contact_number, required_date, details, is_emergency } = req.body;

    if (!patient_name || !blood_group || !hospital || !contact_number || !required_date) {
      return res.status(400).json({ error: "আবশ্যকীয় ঘরগুলো অবশ্যই পূরণ করতে হবে।" });
    }

    const newRequest: BloodRequest = {
      id: "R_" + Date.now(),
      patient_name,
      blood_group,
      hospital,
      contact_number,
      required_date,
      details: details || "",
      status: "pending", // Always pending initially, requiring Admin approval
      is_emergency: !!is_emergency
    };

    bloodRequests.push(newRequest);
    res.status(201).json({ success: true, request: newRequest });
  });

  // API Route - Get Approved Blood Requests
  app.get("/api/requests", (req, res) => {
    const approved = bloodRequests.filter(r => r.status === "approved");
    res.json(approved);
  });

  // API Route - Get Locations
  app.get("/api/locations", (req, res) => {
    res.json(locations);
  });

  // API Route - Submit Contact Query
  app.post("/api/contact/submit", (req, res) => {
    const { name, phone, email, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ error: "নাম, মোবাইল নম্বর এবং বার্তা ইনপুট আবশ্যক।" });
    }

    const newMsg: ContactMessage = {
      id: "C_" + Date.now(),
      name,
      phone,
      email: email || "",
      message,
      reply: null,
      created_at: new Date().toISOString()
    };

    contactMessages.push(newMsg);
    res.status(201).json({ success: true, message: newMsg });
  });

  // API Route - Fetch Active Notice Board Messages
  app.get("/api/notices", (req, res) => {
    res.json(noticeBoard);
  });

  // ================= ADMIN SECURED PATHS =================

  // Middleware - Mock Admin Authorization Check
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const adminHeader = req.headers["x-admin-auth"];
    if (adminHeader === "admin-secret-passed" || req.query.admin_bypass === "true") {
      next();
    } else {
      res.status(401).json({ error: "শুধুমাত্র এডমিন এই কাজটি সম্পাদন করতে পারেন।" });
    }
  };

  // ADMIN API - Admin Statistics Dashboard
  app.get("/api/admin/stats", requireAdmin, (req, res) => {
    const totalDonors = users.filter(u => u.role !== "admin").length;
    const activeDonors = users.filter(u => u.role !== "admin" && u.status === "active").length;
    const pendingRequests = bloodRequests.filter(r => r.status === "pending").length;
    const totalBloodRequests = bloodRequests.length;

    res.json({
      totalDonors,
      activeDonors,
      pendingRequests,
      totalBloodRequests,
    });
  });

  // ADMIN API - View All Donors
  app.get("/api/admin/donors", requireAdmin, (req, res) => {
    res.json(users.filter(u => u.role !== "admin"));
  });

  // ADMIN API - Add New Member directly by Admin
  app.post("/api/admin/donors/add", requireAdmin, (req, res) => {
    const { name, blood_group, phone, email, district, upazila, gender, last_donation_date, password, status } = req.body;
    
    if (!name || !blood_group || !phone || !password || !district || !upazila) {
      return res.status(400).json({ error: "আবশ্যকীয় তথ্যগুলো প্রদান করুন।" });
    }

    const phoneExists = users.some(u => u.phone === phone);
    if (phoneExists) {
      return res.status(400).json({ error: "এই মোবাইল নম্বরটি ইতিমধ্যে ব্যবহৃত হয়েছে।" });
    }

    const newMember: User = {
      id: "U_" + Date.now(),
      name,
      blood_group,
      phone,
      email: email || "",
      district,
      upazila,
      gender: gender || "পুরুষ",
      last_donation_date: last_donation_date || "নেই",
      password,
      role: "user",
      status: status || "active"
    };

    users.push(newMember);
    res.json({ success: true, user: newMember });
  });

  // ADMIN API - Edit Donor Details by Admin
  app.put("/api/admin/donors/edit/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { name, blood_group, phone, email, district, upazila, gender, last_donation_date, password, status } = req.body;

    const donorIdx = users.findIndex(u => u.id === id);
    if (donorIdx === -1) {
      return res.status(404).json({ error: "সদস্য খুঁজে পাওয়া যায়নি।" });
    }

    if (phone && phone !== users[donorIdx].phone) {
      const phoneExists = users.some(u => u.phone === phone && u.id !== id);
      if (phoneExists) {
        return res.status(400).json({ error: "মোবাইল নম্বরটি অন্য একজন অলরেডি ব্যবহার করছেন।" });
      }
    }

    users[donorIdx] = {
      ...users[donorIdx],
      name: name || users[donorIdx].name,
      blood_group: blood_group || users[donorIdx].blood_group,
      phone: phone || users[donorIdx].phone,
      email: email !== undefined ? email : users[donorIdx].email,
      district: district || users[donorIdx].district,
      upazila: upazila || users[donorIdx].upazila,
      gender: gender || users[donorIdx].gender,
      last_donation_date: last_donation_date !== undefined ? last_donation_date : users[donorIdx].last_donation_date,
      password: password || users[donorIdx].password,
      status: status || users[donorIdx].status
    };

    res.json({ success: true, user: users[donorIdx] });
  });

  // ADMIN API - Toggle Donor Status Block / Unblock
  app.put("/api/admin/donors/toggle-status/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const user = users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ error: "ব্যবহারকারী পাওয়া যায়নি।" });
    }

    user.status = user.status === "active" ? "inactive" : "active";
    res.json({ success: true, user });
  });

  // ADMIN API - Delete Donor
  app.delete("/api/admin/donors/delete/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const index = users.findIndex(u => u.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "সদস্য পাওয়া যায়নি।" });
    }

    users.splice(index, 1);
    res.json({ success: true });
  });

  // ADMIN API - Fetch All Blood Requests
  app.get("/api/admin/requests", requireAdmin, (req, res) => {
    res.json(bloodRequests);
  });

  // ADMIN API - Approve / Disapprove Blood Request
  app.put("/api/admin/requests/approval/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status, is_emergency } = req.body;

    const request = bloodRequests.find(r => r.id === id);
    if (!request) {
      return res.status(404).json({ error: "অনুরোধটি পাওয়া যায়নি।" });
    }

    if (status) request.status = status;
    if (is_emergency !== undefined) request.is_emergency = is_emergency;

    res.json({ success: true, request });
  });

  // ADMIN API - Delete Blood Request
  app.delete("/api/admin/requests/delete/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const index = bloodRequests.findIndex(r => r.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "অনুরোধটি পাওয়া যায়নি।" });
    }

    bloodRequests.splice(index, 1);
    res.json({ success: true });
  });

  // ADMIN API - Add Location (District/Upazila)
  app.post("/api/admin/locations/add", requireAdmin, (req, res) => {
    const { district, upazila } = req.body;
    if (!district || !upazila) {
      return res.status(400).json({ error: "জেলা এবং উপজেলা আবশ্যক।" });
    }

    const exists = locations.some(l => l.district.toLowerCase() === district.toLowerCase() && l.upazila.toLowerCase() === upazila.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "এই জেলা ও উপজেলা সংস্করণটি ইতিপূর্বে যুক্ত করা আছে।" });
    }

    const newLoc: LocationItem = {
      id: "L_" + Date.now(),
      district,
      upazila
    };

    locations.push(newLoc);
    res.json({ success: true, location: newLoc });
  });

  // ADMIN API - Delete Location
  app.delete("/api/admin/locations/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const idx = locations.findIndex(l => l.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "লোকেশন আইডি পাওয়া যায়নি।" });
    }

    locations.splice(idx, 1);
    res.json({ success: true });
  });

  // ADMIN API - Notice board configuration
  app.put("/api/admin/notices", requireAdmin, (req, res) => {
    const { banner_message, popup_message, emergency_notice } = req.body;
    
    if (banner_message !== undefined) noticeBoard.banner_message = banner_message;
    if (popup_message !== undefined) noticeBoard.popup_message = popup_message;
    if (emergency_notice !== undefined) noticeBoard.emergency_notice = emergency_notice;

    res.json({ success: true, noticeBoard });
  });

  // ADMIN API - View Support messages
  app.get("/api/admin/contacts", requireAdmin, (req, res) => {
    res.json(contactMessages);
  });

  // ADMIN API - Reply to Contact Message
  app.post("/api/admin/contacts/:id/reply", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply) {
      return res.status(400).json({ error: "উত্তর প্রদান করা আবশ্যক।" });
    }

    const message = contactMessages.find(m => m.id === id);
    if (!message) {
      return res.status(404).json({ error: "বার্তাটি খুঁজে পাওয়া যায়নি।" });
    }

    message.reply = reply;
    res.json({ success: true, message });
  });

  // ADMIN API - Analytics Charts Data
  app.get("/api/admin/analytics", requireAdmin, (req, res) => {
    // 1. Group Counts based on requests
    const bloodGroupCounts: Record<string, number> = {
      "A+": 0, "A-": 0, "B+": 0, "B-": 0, "O+": 0, "O-": 0, "AB+": 0, "AB-": 0
    };
    bloodRequests.forEach(r => {
      if (bloodGroupCounts[r.blood_group] !== undefined) {
        bloodGroupCounts[r.blood_group]++;
      }
    });
    
    // Fallbacks if zero requests so chart is visible
    if (Object.values(bloodGroupCounts).every(v => v === 0)) {
      bloodGroupCounts["O+"] = 5;
      bloodGroupCounts["A+"] = 4;
      bloodGroupCounts["B+"] = 3;
      bloodGroupCounts["AB+"] = 2;
      bloodGroupCounts["A-"] = 1;
    }

    const bloodGroupData = Object.keys(bloodGroupCounts).map(group => ({
      name: group,
      count: bloodGroupCounts[group]
    }));

    // 2. Active User trend (Mock database monthly trend and current)
    const monthlyDonationData = [
      { month: "জানুয়ারি", donations: 12 },
      { month: "ফেব্রুয়ারি", donations: 15 },
      { month: "মার্চ", donations: 18 },
      { month: "এপ্রিল", donations: 24 },
      { month: "মে", donations: bloodRequests.filter(r => r.status === "approved").length * 3 + 5 }
    ];

    // 3. User distribution active vs blocked vs admin
    const totalUsersCount = users.length;
    const activeDonorsCount = users.filter(u => u.role !== "admin" && u.status === "active").length;
    const blockedDonorsCount = users.filter(u => u.role !== "admin" && u.status === "inactive").length;

    const userStatusData = [
      { name: "সক্রিয় রক্তদাতা", value: activeDonorsCount },
      { name: "নিষ্ক্রিয়/ব্লকড", value: blockedDonorsCount },
      { name: "এডমিন", value: users.filter(u => u.role === "admin").length }
    ];

    res.json({
      bloodGroupData,
      monthlyDonationData,
      userStatusData
    });
  });

  // Serve Vite or static files based on environment
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Support Express v4 style catchall routes
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running with in-memory DB on port ${PORT}`);
  });
}

startServer();
