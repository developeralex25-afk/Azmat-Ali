export type CertificateType = 'MC' | 'CC';
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Rejected' | 'Ready for Download';

export interface StudentProfile {
  uid: string;
  name: string;
  fatherName: string;
  enrolmentNumber: string;
  rollNumber: string;
  course: string;
  department: string;
  passingYear: string;
  phone: string;
  email: string;
  profilePhoto?: string;
  role: 'student' | 'admin';
}

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  certificateType: CertificateType;
  submissionDate: string;
  status: ApplicationStatus;
  remarks?: string;
  reasonForMigration?: string;
  documents?: { type: string; url: string }[];
}

export interface Certificate {
  id: string;
  applicationId: string;
  studentId: string;
  certificateType: CertificateType;
  issueDate: string;
  certificateId: string;
  pdfUrl?: string;
  qrCode?: string;
  studentName: string;
  fatherName: string;
  enrolmentNumber: string;
  rollNumber: string;
  course: string;
}
