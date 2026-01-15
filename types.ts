
export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export type RecordType = 'grade' | 'absence' | 'remark' | 'no_homework';

export interface UserProfile {
  firstName: string;
  lastName: string;
  schoolName: string;
  className: string;
  role: UserRole;
  password?: string; // Only for teachers
}

export interface StudentEntry {
  id: string;
  fullName: string;
  schoolName: string;
  className: string;
}

export interface SchoolRecord {
  id: string;
  studentId: string; // Combined name+class+school as unique key
  subject: string;
  type: RecordType;
  value?: number; // For grade (2-5)
  comment?: string; // Reason for remark, absence or no_homework
  date: string;
}

export interface Homework {
  id: string;
  schoolName: string;
  className: string;
  subject: string;
  description: string;
  deadline: string;
}

export interface ChatMessage {
  id: string;
  schoolName: string;
  className: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface AppData {
  records: SchoolRecord[];
  homework: Homework[];
  students: StudentEntry[];
  messages: ChatMessage[];
}
