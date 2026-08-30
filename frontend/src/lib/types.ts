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
  role: Role;
}

export interface AuthResponse {
  jwt: string;
  user: User;
}

export interface Course {
  id: number;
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
  title: string;
  content?: string;
  order?: number;
  course?: number | Course;
  completed?: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
}

export interface Quiz {
  id: number;
  title: string;
  questions: QuizQuestion[];
  course?: number | Course;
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
  course: Course;
  progress?: number;
  enrolledAt?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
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
