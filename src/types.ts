export interface User {
  id: string;
  name: string;
  blood_group: string;
  phone: string;
  email: string;
  district: string;
  upazila: string;
  gender: string;
  last_donation_date: string;
  password?: string;
  role: "admin" | "user";
  status: "active" | "inactive";
}

export interface BloodRequest {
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

export interface LocationItem {
  id: string;
  district: string;
  upazila: string;
}

export interface Notice {
  banner_message: string;
  popup_message: string;
  emergency_notice: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  reply: string | null;
  created_at: string;
}

export interface AdminStats {
  totalDonors: number;
  activeDonors: number;
  pendingRequests: number;
  totalBloodRequests: number;
}
