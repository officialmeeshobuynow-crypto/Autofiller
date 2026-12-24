export interface OwnerSettings {
  // Payment Gateway
  phonePeNumber: string;
  upiId: string;
  qrCodeImageUrl: string;
  ownerName: string;
  autoApprove: boolean;
  paymentNoticeText: string;

  // Support Contacts
  supportPhone: string;
  supportWhatsapp: string;
  supportEmail: string;
  supportHours: string;

  // Live Broadcast & Announcement
  announcementText: string;
  showAnnouncement: boolean;
  announcementType: 'offer' | 'info' | 'urgent';

  // Website & System Controls
  maintenanceMode: boolean;
  maintenanceMessage: string;
  enableAiOcr: boolean;
  enableExtensionModal: boolean;
  allowGuestFreeTrial: boolean;
  receiptWatermarkText: string;
  servicePortalFeeSuggested: number;
  disabledServiceIds: string[];
}

export interface PaymentRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  cscCenterName: string;
  planId: 'starter_monthly' | 'pro_annual' | 'cyber_cafe_unlimited';
  planName: string;
  amount: number;
  utrNumber: string;
  screenshotBase64?: string;
  status: 'pending' | 'approved' | 'rejected';
  generatedLicenseKey?: string;
  createdAt: string;
  approvedAt?: string;
  notes?: string;
}

export const DEFAULT_OWNER_SETTINGS: OwnerSettings = {
  phonePeNumber: '9835123456',
  upiId: 'theinsaniyat@upi',
  qrCodeImageUrl: '',
  ownerName: 'THE-INSANIYAT ADMIN',
  autoApprove: false,
  paymentNoticeText: 'कृपया QR कोड स्कैन करके या PhonePe नंबर पर भुगतान करने के बाद 12 अंकों का UTR नंबर व स्क्रीनशॉट दर्ज करें।',

  supportPhone: '+91 98351 23456',
  supportWhatsapp: '+91 98351 23456',
  supportEmail: 'support@theinsaniyat.com',
  supportHours: 'सुबह 08:00 AM से रात 10:00 PM (सोमवार - रविवार)',

  announcementText: 'विशेष ऑफर: बिहार व ऑल इंडिया CSC ऑपरेटरों के लिए वार्षिक प्रो प्लान पर 60% की भारी छूट चालू है! तुरंत एक्टिवेट करें।',
  showAnnouncement: true,
  announcementType: 'offer',

  maintenanceMode: false,
  maintenanceMessage: 'पोर्टल पर सर्वर मेंटेनेंस कार्य प्रगति पर है। कृपया कुछ समय बाद पुनः प्रयास करें।',
  enableAiOcr: true,
  enableExtensionModal: true,
  allowGuestFreeTrial: true,
  receiptWatermarkText: 'AutoForm AI • जन सेवा केंद्र डिजिटल सेवा',
  servicePortalFeeSuggested: 50,
  disabledServiceIds: [],
};

const SETTINGS_KEY = 'autoform_owner_settings_v1';
const REQUESTS_KEY = 'autoform_payment_requests_v1';

export function getOwnerSettings(): OwnerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_OWNER_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed reading owner settings', e);
  }
  return DEFAULT_OWNER_SETTINGS;
}

export function saveOwnerSettings(settings: OwnerSettings & { apiToken?: string }): void {
  try {
    // Explicitly exclude any sensitive apiToken from localStorage
    const { apiToken, ...settingsToStore } = (settings as any);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settingsToStore));
  } catch (e) {
    console.error('Failed saving owner settings', e);
  }
}


// Clean real-working state for market launch (no dummy test requests)
export const INITIAL_PAYMENT_REQUESTS: PaymentRequest[] = [];

export function getPaymentRequests(): PaymentRequest[] {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed reading payment requests', e);
  }
  return INITIAL_PAYMENT_REQUESTS;
}

export function savePaymentRequests(requests: PaymentRequest[]): void {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  } catch (e) {
    console.error('Failed saving payment requests', e);
  }
}

export function addPaymentRequest(req: Omit<PaymentRequest, 'id' | 'createdAt' | 'status'>): PaymentRequest {
  const all = getPaymentRequests();
  const newReq: PaymentRequest = {
    ...req,
    id: `PAY-REQ-${Date.now().toString().slice(-6)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const updated = [newReq, ...all];
  savePaymentRequests(updated);
  return newReq;
}
