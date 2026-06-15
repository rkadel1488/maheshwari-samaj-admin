// ─── Auth ─────────────────────────────────────────────────────────────────────

export type Role = 'SUPER_ADMIN' | 'COMMITTEE_ADMIN' | 'EDITOR' | 'VIEWER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Member ───────────────────────────────────────────────────────────────────

export type MembershipType = 'ORDINARY' | 'LIFE' | 'PATRON';

export interface Member {
  id: string;
  memberNumber?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  ward?: string;
  membershipType: MembershipType;
  gotra?: string;
  occupation?: string;
  spouseName?: string;
  children?: string[];
  photo?: string;
  isActive: boolean;
  joinedAt: string;
  createdAt: string;
  bloodDonor?: { bloodGroup: BloodGroup; isAvailable: boolean } | null;
}

export interface MemberFormData {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  ward?: string;
  membershipType: MembershipType;
  gotra?: string;
  occupation?: string;
  spouseName?: string;
}

// ─── Blood Donor ──────────────────────────────────────────────────────────────

export type BloodGroup =
  | 'A_POSITIVE' | 'A_NEGATIVE'
  | 'B_POSITIVE' | 'B_NEGATIVE'
  | 'O_POSITIVE' | 'O_NEGATIVE'
  | 'AB_POSITIVE' | 'AB_NEGATIVE';

export const BLOOD_GROUP_LABELS: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+', A_NEGATIVE: 'A-',
  B_POSITIVE: 'B+', B_NEGATIVE: 'B-',
  O_POSITIVE: 'O+', O_NEGATIVE: 'O-',
  AB_POSITIVE: 'AB+', AB_NEGATIVE: 'AB-',
};

export interface BloodDonor {
  id: string;
  memberId: string;
  bloodGroup: BloodGroup;
  isAvailable: boolean;
  lastDonated?: string;
  notes?: string;
  member: { id: string; name: string; phone: string; address?: string; ward?: string };
}

// ─── Job ──────────────────────────────────────────────────────────────────────

export type JobStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salaryRange?: string;
  employmentType: string;
  contactDetails: string;
  deadline: string;
  category?: string;
  status: JobStatus;
  createdAt: string;
  _count?: { applications: number };
}

// ─── Content ──────────────────────────────────────────────────────────────────

export type PostType = 'ANNOUNCEMENT' | 'NEWS' | 'NOTICE';
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  type: PostType;
  status: PostStatus;
  publishedAt?: string;
  scheduledAt?: string;
  createdAt: string;
}

// ─── Event ────────────────────────────────────────────────────────────────────

export interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  venue?: string;
  time?: string;
  category?: string;
  photo?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Gallery ──────────────────────────────────────────────────────────────────

export interface GalleryImage {
  id: string;
  url: string;
  publicId?: string;
  caption?: string;
  album?: string;
  sortOrder: number;
  createdAt: string;
}

// ─── Matrimony ────────────────────────────────────────────────────────────────

export type Gender = 'MALE' | 'FEMALE';
export type MatrimonyStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

export interface MatrimonyProfile {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: Gender;
  education: string;
  profession: string;
  location: string;
  gotra?: string;
  photo?: string;
  familyBackground?: string;
  partnerPrefs?: { ageRange?: string; education?: string; location?: string; other?: string };
  contactPhone: string;
  contactEmail?: string;
  status: MatrimonyStatus;
  expiresAt?: string;
  createdAt: string;
  _count?: { interests: number };
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  members: { total: number; active: number; byType: { membershipType: MembershipType; _count: number }[] };
  bloodDonors: { total: number; available: number; byGroup: { bloodGroup: BloodGroup; isAvailable: boolean; _count: number }[] };
  jobs: { active: number; pending: number };
  matrimony: { pending: number; approved: number };
  upcomingEvents: Event[];
  recentPosts: CommunityPost[];
  totalUsers: number;
  recentActivity: AuditLog[];
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId?: string;
  createdAt: string;
  user: { name: string; email: string };
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: { total: number; page: number; limit: number; pages: number };
}
