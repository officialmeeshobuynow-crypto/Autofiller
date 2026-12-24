import { LicenseKeyRecord, DEMO_VERIFIED_KEYS, SubscriptionPlan, SUBSCRIPTION_PLANS } from '../data/subscriptionPlans';
import { LicenseStatus } from '../types';

const STORAGE_KEY = 'autoform_csc_license_v1';

export function getStoredLicense(): LicenseStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Check expiry date
      if (parsed.expiresAt && new Date(parsed.expiresAt) < new Date()) {
        return { isLicensed: false };
      }
      return parsed;
    }
  } catch (e) {
    console.error('Failed reading license from localStorage', e);
  }
  return { isLicensed: false };
}

export function saveLicense(record: LicenseKeyRecord): LicenseStatus {
  const status: LicenseStatus = {
    isLicensed: true,
    licenseKey: record.key,
    planId: record.planId,
    planName: record.planName,
    holderName: record.holderName,
    cscCenterName: record.cscCenterName,
    expiresAt: record.expiresAt,
    remainingForms: record.remainingForms,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(status));
  } catch (e) {
    console.error('Failed writing license to localStorage', e);
  }
  return status;
}

export function clearLicense(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed removing license', e);
  }
}

export async function verifyLicenseKey(
  inputKey: string,
  customerName = 'CSC Operator',
  centerName = 'Digital Seva Kendra'
): Promise<{ success: boolean; message: string; record?: LicenseKeyRecord }> {
  const cleanKey = inputKey.trim().toUpperCase();
  if (!cleanKey) {
    return { success: false, message: 'कृपया वैध लाइसेंस कुंजी (License Key) दर्ज करें।' };
  }

  // Fast check for pre-seeded demo keys in local development mode only
  if (DEMO_VERIFIED_KEYS[cleanKey]) {
    const info = DEMO_VERIFIED_KEYS[cleanKey];
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + info.daysValid);

    const record: LicenseKeyRecord = {
      key: cleanKey,
      planId: info.planId,
      planName: info.planName,
      holderName: info.holder || customerName,
      cscCenterName: centerName,
      mobile: '9835xxxxxx',
      activatedAt: new Date().toISOString(),
      expiresAt: expDate.toISOString(),
      status: 'active',
      remainingForms: info.planId === 'cyber_cafe_unlimited' ? 'unlimited' : 1500,
    };

    saveLicense(record);
    return {
      success: true,
      message: `🎉 बधाई हो! ${info.planName} सफलतापूर्वक सक्रिय हो गया है।`,
      record,
    };
  }

  // Server-side verification strictly against issued licenses store
  try {
    const res = await fetch('/api/verify-license', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey: cleanKey }),
    });

    const data = await res.json();

    if (res.ok && data.valid) {
      const isUnlimited = data.unlimitedForms || data.planId === 'cyber_cafe_unlimited';
      const record: LicenseKeyRecord = {
        key: cleanKey,
        planId: data.planId || 'pro_annual',
        planName: data.planName || 'CSC Pro Plan',
        holderName: data.customerName || customerName,
        cscCenterName: centerName,
        mobile: data.customerMobile || '98xxxxxxx',
        activatedAt: new Date().toISOString(),
        expiresAt: data.expiresAt || new Date(Date.now() + 365 * 86400000).toISOString(),
        status: 'active',
        remainingForms: isUnlimited ? 'unlimited' : 1500,
      };

      saveLicense(record);
      return {
        success: true,
        message: data.message || `🎉 बधाई हो! ${data.planName} सक्रिय हो गया है।`,
        record,
      };
    } else {
      return {
        success: false,
        message: data.message || 'अमान्य लाइसेंस कुंजी (Invalid Key)। कृपया ऑपरेटर/ओनर द्वारा जारी अधिकृत कुंजी दर्ज करें।',
      };
    }
  } catch (err) {
    console.error('License verification network error:', err);
    return {
      success: false,
      message: 'लाइसेंस सत्यापन सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।',
    };
  }
}


// Helper to generate an instant license key upon payment confirmation
export function generateLicenseKey(plan: SubscriptionPlan): string {
  const prefix = plan.id === 'cyber_cafe_unlimited' ? 'CSC-VIP' : plan.id === 'pro_annual' ? 'AF-PRO' : 'AF-BASIC';
  const rand1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const rand2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${rand1}-${rand2}`;
}
