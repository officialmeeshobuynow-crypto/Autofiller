export type DocumentType =
  | 'aadhaar'
  | 'pan'
  | 'marksheet10'
  | 'marksheet12'
  | 'caste'
  | 'income'
  | 'income_proof'
  | 'address_proof'
  | 'domicile'
  | 'voter_id'
  | 'photo'
  | 'signature'
  | 'other';

export interface UploadedDoc {
  id: string;
  name: string;
  type: DocumentType;
  label: string;
  previewUrl: string;
  base64: string;
  mimeType: string;
  sizeKb: number;
  extractedAt?: string;
  status: 'pending' | 'extracting' | 'verified' | 'error';
  extractedInfo?: string;
}

export interface AddressInfo {
  careOf: string;
  houseNumber: string;
  streetVillage: string;
  village?: string;
  postOffice: string;
  policeStation: string;
  tehsil: string;
  subDivision?: string;
  block?: string;
  district: string;
  state: string;
  pincode: string;
  fullAddress: string;
}

export interface EducationInfo {
  tenthBoard: string;
  tenthRollNo: string;
  tenthPassingYear: string;
  tenthTotalMarks: string;
  tenthObtainedMarks: string;
  tenthPercentage: string;
  twelfthBoard: string;
  twelfthRollNo: string;
  twelfthPassingYear: string;
  twelfthStream: string;
  twelfthPercentage: string;
  graduationDegree: string;
  graduationUniversity: string;
  graduationPassingYear: string;
  graduationPercentage: string;
}

export interface CandidateProfile {
  // Personal
  candidateName: string;
  candidateNameHindi: string;
  fatherName: string;
  fatherNameHindi?: string;
  motherName: string;
  motherNameHindi?: string;
  husbandName?: string;
  husbandNameHindi?: string;
  wardNo?: string;
  dob: string; // YYYY-MM-DD
  gender: 'Male' | 'Female' | 'Transgender' | '';
  category: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | '';
  subCaste: string;
  maritalStatus: 'Unmarried' | 'Married' | 'Divorced' | 'Widowed';
  nationality: string;
  religion: string;
  
  // Contact
  mobileNumber: string;
  whatsappNumber: string;
  email: string;

  // Identity
  aadhaarNumber: string;
  panNumber: string;
  voterIdNumber: string;

  // Certificates & Income
  casteCertNumber: string;
  casteCertIssueDate: string;
  casteIssuingAuthority: string;
  incomeCertNumber: string;
  incomeCertIssueDate: string;
  annualIncome: string;
  agricultureIncome?: string;
  businessIncome?: string;
  serviceIncome?: string;
  otherIncome?: string;
  incomePurpose?: string;
  incomeDetails?: any;
  domicileCertNumber: string;
  domicileCertIssueDate: string;

  // Address
  address: AddressInfo;

  // Education
  education: EducationInfo;

  // Uploaded documents & assets
  documents: UploadedDoc[];
  photoBase64?: string;
  signatureBase64?: string;
}

export type GovtFormCategory =
  | 'govt_jobs'
  | 'govt_schemes'
  | 'certificates'
  | 'identity_cards'
  | 'job_vacancy'
  | 'certificate'
  | 'citizen_scheme';

export interface FormFieldDefinition {
  id: string;
  label: string;
  labelHindi: string;
  type: 'text' | 'number' | 'select' | 'date' | 'file' | 'textarea' | 'radio';
  profileKey?: string;
  options?: string[];
  required: boolean;
  helpText?: string;
}

export interface GovtFormSchema {
  id: string;
  title: string;
  titleHindi: string;
  category: GovtFormCategory;
  cscCategory?: 'govt_jobs' | 'govt_schemes' | 'certificates' | 'identity_cards';
  state?: 'Bihar' | 'Uttar Pradesh' | 'All India' | string;
  department: string;
  portalName: string;
  portalUrl: string;
  statePortalUrls?: {
    bihar?: { url: string; portalName: string; note?: string };
    up?: { url: string; portalName: string; note?: string };
    [key: string]: { url: string; portalName: string; note?: string } | undefined;
  };
  badge: string;
  qualification?: string;
  qualificationHindi?: string;
  eligibilityBullets?: string[];
  serviceBenefits?: string[];
  processingDays?: string;
  officialLogo?: string;
  importantDates?: {
    startDate: string;
    lastDate: string;
    examDateOrTimeline: string;
  };
  applicationFee: {
    general: number;
    obc: number;
    scSt: number;
    female: number;
  };
  ageLimit: {
    min: number;
    max: number;
    cutoffDate: string;
    relaxation: {
      obc: number;
      scSt: number;
      pwd: number;
    };
  };
  requiredDocs: DocumentType[];
  documentsNeededList?: string[];
  steps: {
    id: string;
    title: string;
    titleHindi: string;
    fields: FormFieldDefinition[];
  }[];
  description: string;
  isLatest?: boolean;
  isNewToday?: boolean;
  totalVacancies?: string;
  lastUpdatedTime?: string;
  trendingTag?: string;
}

export interface AcknowledgmentReceipt {
  applicationNumber: string;
  formId: string;
  formTitle: string;
  department: string;
  candidateName: string;
  fatherName: string;
  category: string;
  mobile: string;
  whatsapp: string;
  feeAmount: number;
  feeStatus: 'Exempted' | 'Paid' | 'Pending';
  transactionId?: string;
  submissionDate: string;
  submissionTime: string;
  barcode: string;
  qrCodeData: string;
  dispatchedToWhatsApp: boolean;
  remarks: string;
}

export interface LicenseStatus {
  isLicensed: boolean;
  licenseKey?: string;
  planId?: 'starter_monthly' | 'pro_annual' | 'cyber_cafe_unlimited';
  planName?: string;
  holderName?: string;
  cscCenterName?: string;
  expiresAt?: string;
  remainingForms?: number | 'unlimited';
}

