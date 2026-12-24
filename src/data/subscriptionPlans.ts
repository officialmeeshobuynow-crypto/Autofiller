export interface SubscriptionPlan {
  id: 'starter_monthly' | 'pro_annual' | 'cyber_cafe_unlimited';
  name: string;
  nameHindi: string;
  price: number;
  originalPrice: number;
  billingPeriod: string;
  isFree?: boolean;
  badge?: string;
  popular?: boolean;
  features: string[];
  maxFormsPerMonth: number | 'unlimited';
  supportType: string;
  enabled?: boolean;
}

export interface LicenseKeyRecord {
  key: string;
  planId: 'starter_monthly' | 'pro_annual' | 'cyber_cafe_unlimited';
  planName: string;
  holderName: string;
  cscCenterName: string;
  mobile: string;
  activatedAt: string;
  expiresAt: string;
  status: 'active' | 'expired' | 'suspended';
  remainingForms: number | 'unlimited';
}

// 1 Free Plan + 2 Paid Plans (All customizable from Owner Control Room)
export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter_monthly',
    name: 'CSC Free Starter Plan',
    nameHindi: 'निःशुल्क परीक्षण प्लान (100% फ्री)',
    price: 0,
    originalPrice: 299,
    billingPeriod: 'आजीवन निःशुल्क (Free Forever)',
    isFree: true,
    badge: '🎁 100% FREE',
    popular: false,
    enabled: true,
    features: [
      'क्रोम एक्सटेंशन 1-क्लिक ऑटो-फिल सक्रिय',
      'प्रति माह 15 निःशुल्क फॉर्म ऑटो-फिल',
      'बिहार RTPS, SSC, Railway व CSBC सपोर्ट',
      'दस्तावेज़ Gemini AI OCR स्कैनर',
      'ग्राहक डेटा सेव और रसीद प्रिंटिंग',
      'कम्युनिटी सहायता एवं अपडेट्स'
    ],
    maxFormsPerMonth: 15,
    supportType: 'Community Support'
  },
  {
    id: 'pro_annual',
    name: 'CSC Pro Annual (Best Value)',
    nameHindi: 'वार्षिक प्रो प्लान (सबसे लोकप्रिय)',
    price: 1999,
    originalPrice: 3999,
    billingPeriod: '12 महीने वैध (पूरा साल)',
    isFree: false,
    popular: true,
    enabled: true,
    badge: '🔥 सबसे ज्यादा बिकने वाला (Save 60%)',
    features: [
      'क्रोम एक्सटेंशन असीमित 1-Click Autofill',
      'महीने में 1,500 फॉर्म ऑटो-फिल',
      'ऑल इंडिया + बिहार/यूपी सभी 35+ सरकारी पोर्टल्स',
      'अल्ट्रा-फास्ट AI ओसीआर एवं मार्कशीट टेबल एक्सट्रैक्टर',
      'अनलिमिटेड ग्राहक डेटाबेस एवं रसीद प्रिंटिंग',
      'प्राथमिकता व्हाट्सएप व कॉल सहायता (Priority VIP)'
    ],
    maxFormsPerMonth: 1500,
    supportType: 'Priority Support'
  },
  {
    id: 'cyber_cafe_unlimited',
    name: 'Cyber Cafe Enterprise Lifetime',
    nameHindi: 'साइबर कैफे अनलिमिटेड (लाइफटाइम)',
    price: 3499,
    originalPrice: 6999,
    billingPeriod: 'लाइफटाइम / 3 साल फुल एक्सेस',
    isFree: false,
    badge: '⚡ अनलिमिटेड फॉर्म्स',
    enabled: true,
    features: [
      'अनलिमिटेड (Unlimited) फॉर्म ऑटो-फिल',
      'एक साथ 3 कम्प्यूटरों पर एक्सटेंशन इस्तेमाल करें',
      'सभी वर्तमान एवं भविष्य के नए सरकारी पोर्टल्स अनलॉक',
      'ब्रांडिंग के साथ ग्राहक रसीद व रिपोर्ट',
      'फुल ऑटोमैटिक कैप्चा एवं ओटीपी कम्पेनियन',
      '24x7 डायरेक्ट कॉल व व्हाट्सएप ऑपरेटर सहायता'
    ],
    maxFormsPerMonth: 'unlimited',
    supportType: '24/7 Dedicated Support'
  }
];

const PLANS_STORAGE_KEY = 'autoform_custom_plans_v1';

// Get currently active plans (loaded from Owner Control Room if customized)
export function getActiveSubscriptionPlans(): SubscriptionPlan[] {
  try {
    const raw = localStorage.getItem(PLANS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed reading custom plans, using defaults', e);
  }
  return DEFAULT_SUBSCRIPTION_PLANS;
}

// Save customized plans from Owner Control Room
export function saveCustomSubscriptionPlans(plans: SubscriptionPlan[]): void {
  try {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
  } catch (e) {
    console.error('Failed saving custom plans', e);
  }
}

// Legacy export for backward compatibility
export const SUBSCRIPTION_PLANS = DEFAULT_SUBSCRIPTION_PLANS;

// Free Plan Instant Key for CSC operators
export const FREE_STARTER_KEY = 'FREE-AUTOFORM-STARTER-2026';

// Verified demo license keys (active strictly in development/testing mode)
const isDev = (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') || 
  (typeof import.meta !== 'undefined' && Boolean((import.meta as any).env?.DEV));


export const DEMO_VERIFIED_KEYS: Record<string, { planId: SubscriptionPlan['id']; planName: string; daysValid: number; holder: string }> = isDev ? {
  'FREE-AUTOFORM-STARTER-2026': {
    planId: 'starter_monthly',
    planName: 'CSC Free Starter Plan',
    daysValid: 3650,
    holder: 'Free Registered Operator'
  },
  'AUTOFORM-PRO-2026-BIHAR': {
    planId: 'pro_annual',
    planName: 'CSC Pro Annual (बिहार स्पेशल)',
    daysValid: 365,
    holder: 'Bihar CSC Operator VLE'
  },
  'CSC-VIP-9999-BIHAR': {
    planId: 'cyber_cafe_unlimited',
    planName: 'Cyber Cafe Enterprise Lifetime',
    daysValid: 1095,
    holder: 'Danapur Cyber Cafe'
  }
} : {};

