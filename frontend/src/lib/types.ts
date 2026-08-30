export type RoleName =
  | "Student"
  | "Instructor"
  | "Content Manager"
  | "Admin"
  | "Authenticated"
  | "Public";

export interface Role {
  id: number;
  name: RoleName;
  type?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role?: Role;
}

export interface AuthResponse {
  jwt: string;
  user: User;
}

export interface Course {
  id: number;
  documentId?: string;
  title: string;
  description?: string;
  slug?: string;
  publishedAt?: string | null;
  instructor?: User | number | null;
  lessons?: Lesson[];
  quizzes?: Quiz[];
}

export interface Lesson {
  id: number;
  documentId?: string;
  title: string;
  content?: string;
  order?: number;
  course?: number | string | Course;
  completed?: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
}

export interface Quiz {
  id: number;
  documentId?: string;
  title: string;
  questions: QuizQuestion[];
  course?: number | string | Course;
  pastResult?: QuizResult | null;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  submittedAt?: string;
}

export interface Enrollment {
  id: number;
  documentId?: string;
  course: Course;
  progress?: number;
  enrolledAt?: string;
}

export interface BlogPost {
  id: number;
  documentId?: string;
  title: string;
  slug?: string;
  body?: string;
  content?: string;
  excerpt?: string;
  publishedAt?: string | null;
  author?: User | string;
}

export interface AdminStats {
  usersByRole: Record<string, number>;
  totalCourses: number;
  totalEnrollments: number;
  totalUsers?: number;
}

export interface ApiError {
  message: string;
  status: number;
}
