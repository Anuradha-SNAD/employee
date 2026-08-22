export interface Employee {
  id?: string;
  employeeCode?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  joiningDate: string;
  salary: number;
  experienceYears: number;
  address: string;
  zipCode: string;
  department: string;
  designation: string;
  employmentType: string;
  workLocation: string;
  bloodGroup: string;
  gender: string;
  workMode: string;
  maritalStatus: string;
  profilePicture?: string;
  resumeDocument?: string;
  isActive: boolean;
  skills: string[];
}