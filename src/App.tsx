import React, { useState, useEffect } from 'react';
import { Navbar, AppNavStep } from './components/Navbar';
import { CscServiceCatalog } from './components/CscServiceCatalog';
import { ServiceEligibilityView } from './components/ServiceEligibilityView';
import { DocumentUploadStep } from './components/DocumentUploadStep';
import { FormPreviewStep } from './components/FormPreviewStep';
import { OfficialPortalAssistant } from './components/OfficialPortalAssistant';
import { ClientRecordsView } from './components/ClientRecordsView';
import { ChromeExtensionModal } from './components/ChromeExtensionModal';
import { PricingPlansModal } from './components/PricingPlansModal';
import { OwnerControlRoomModal } from './components/OwnerControlRoomModal';
import { CandidateProfile, GovtFormSchema, LicenseStatus } from './types';
import { EMPTY_CANDIDATE_PROFILE } from './data/mockProfiles';
import { CSC_SERVICES_LIST } from './data/cscServices';
import { getStoredLicense } from './utils/licenseManager';
import { getOwnerSettings, OwnerSettings } from './data/ownerControlStore';

const LOCAL_STORAGE_KEY = 'autoform_saved_clients_v1';

export default function App() {
  const [profile, setProfile] = useState<CandidateProfile>(EMPTY_CANDIDATE_PROFILE);
  const [currentStep, setCurrentStep] = useState<AppNavStep>('services');
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>(() => getStoredLicense());
  const [ownerSettings, setOwnerSettings] = useState<OwnerSettings>(() => getOwnerSettings());
  
  // Secret 7-tap Owner Control Room States
  const [tapCount, setTapCount] = useState(0);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [enteredPassword, setEnteredPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
  const [isVerifyingPassword, setIsVerifyingPassword] = useState(false);
  const [ownerAuthToken, setOwnerAuthToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem('autoform_owner_auth_token') || '';
    } catch {
      return '';
    }
  });
  const [showControlRoom, setShowControlRoom] = useState(false);
  const [lastTapTime, setLastTapTime] = useState(0);

  // Default to Bihar RTPS Caste Certificate or first Bihar service
  const [selectedService, setSelectedService] = useState<GovtFormSchema>(() => {
    const biharService = CSC_SERVICES_LIST.find(s => s.id === 'bihar_caste_certificate_rtps');
    return biharService || CSC_SERVICES_LIST[0];
  });
  
  // Persistent saved client profiles for CSC operators (Clean initial state for market launch)
  const [savedProfiles, setSavedProfiles] = useState<CandidateProfile[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse saved profiles from localStorage', e);
    }
    return [];
  });

  // Save to localStorage whenever savedProfiles changes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(savedProfiles));
    } catch (e) {
      console.error('Failed to save profiles to localStorage', e);
    }
  }, [savedProfiles]);

  // Reset profile to empty
  const handleReset = () => {
    setProfile(EMPTY_CANDIDATE_PROFILE);
  };

  // Step 1: When user selects a service from the catalog
  const handleSelectService = (service: GovtFormSchema) => {
    setSelectedService(service);
    setCurrentStep('eligibility');
  };

  // Step 2: When user confirms eligibility and proceeds to upload documents
  const handleProceedToUpload = () => {
    setCurrentStep('upload');
  };

  // Step 3: When documents are scanned/uploaded and user proceeds to preview
  const handleProceedToPreview = () => {
    setCurrentStep('preview');
  };

  // Step 4: When preview is reviewed and user proceeds to official portal assistant
  const handleProceedToPortalAssist = () => {
    setCurrentStep('portal_assist');
  };

  // Save current profile to local client database
  const handleSaveCurrentProfile = (newProfile: CandidateProfile) => {
    setSavedProfiles((prev) => {
      // Avoid duplicate by aadhaar or candidate name
      const existingIdx = prev.findIndex(
        (p) => (p.aadhaarNumber && p.aadhaarNumber === newProfile.aadhaarNumber) ||
               (p.candidateName === newProfile.candidateName && p.mobileNumber === newProfile.mobileNumber)
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = newProfile;
        return updated;
      }
      return [newProfile, ...prev];
    });
  };

  // Delete profile from client database
  const handleDeleteSavedProfile = (index: number) => {
    setSavedProfiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Select profile from client records to fill a form
  const handleSelectFromRecords = (selected: CandidateProfile) => {
    setProfile(selected);
    setCurrentStep('services');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Portal Live Broadcast / Announcement Bar (Controlled by Owner) */}
      {ownerSettings.showAnnouncement && ownerSettings.announcementText && (
        <div className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 select-none shadow-sm transition-all ${
          ownerSettings.announcementType === 'urgent'
            ? 'bg-red-600 text-white'
            : ownerSettings.announcementType === 'offer'
            ? 'bg-linear-to-r from-amber-600 via-amber-500 to-orange-600 text-slate-950 font-black'
            : 'bg-blue-700 text-white'
        }`}>
          <span className="px-1.5 py-0.5 rounded bg-black/20 text-[10px] uppercase font-black shrink-0">
            {ownerSettings.announcementType === 'urgent' ? '🚨 आवश्यक सूचना' : ownerSettings.announcementType === 'offer' ? '🔥 विशेष ऑफर' : '📢 सूचना'}
          </span>
          <span className="truncate">{ownerSettings.announcementText}</span>
        </div>
      )}

      {/* Maintenance Mode Alert Banner (Controlled by Owner) */}
      {ownerSettings.maintenanceMode && (
        <div className="bg-amber-600 text-white py-2 px-4 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-inner">
          <span>⚠️ {ownerSettings.maintenanceMessage || 'वेबसाइट पर वर्तमान में रखरखाव (Maintenance) कार्य चल रहा है।'}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
        profile={profile}
        hasSelectedService={Boolean(selectedService)}
        savedCount={savedProfiles.length}
        licenseStatus={licenseStatus}
        onReset={handleReset}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Step 1: CSC Category & Services List */}
        {currentStep === 'services' && (
          <CscServiceCatalog
            onSelectService={handleSelectService}
          />
        )}

        {/* Step 2: Service Eligibility & Overview */}
        {currentStep === 'eligibility' && selectedService && (
          <ServiceEligibilityView
            service={selectedService}
            onBack={() => setCurrentStep('services')}
            onProceedToUpload={handleProceedToUpload}
          />
        )}

        {/* Step 3: Upload Documents with Real Gemini OCR */}
        {currentStep === 'upload' && selectedService && (
          <DocumentUploadStep
            service={selectedService}
            profile={profile}
            setProfile={setProfile}
            onBackToEligibility={() => setCurrentStep('eligibility')}
            onProceedToPreview={handleProceedToPreview}
          />
        )}

        {/* Step 4: Form Data Preview & Verification */}
        {currentStep === 'preview' && selectedService && (
          <FormPreviewStep
            service={selectedService}
            profile={profile}
            setProfile={setProfile}
            onBackToUpload={() => setCurrentStep('upload')}
            onProceedToPortalAssist={handleProceedToPortalAssist}
          />
        )}

        {/* Step 5: Real Official Portal Assistant (1-Click Bookmarklet, Quick-Copy & Print Slip) */}
        {currentStep === 'portal_assist' && selectedService && (
          <OfficialPortalAssistant
            service={selectedService}
            profile={profile}
            onBackToPreview={() => setCurrentStep('preview')}
            onSaveToRecords={handleSaveCurrentProfile}
          />
        )}

        {/* Dedicated View: Saved Client Database */}
        {currentStep === 'client_records' && (
          <ClientRecordsView
            savedProfiles={savedProfiles}
            onSelectProfile={handleSelectFromRecords}
            onDeleteProfile={handleDeleteSavedProfile}
            onNewProfile={() => {
              setProfile(EMPTY_CANDIDATE_PROFILE);
              setCurrentStep('services');
            }}
          />
        )}

        {/* Dedicated View: Chrome Extension Helper */}
        {currentStep === 'extension' && (
          <ChromeExtensionModal
            onOpenPricing={() => setCurrentStep('pricing')}
          />
        )}

        {/* Dedicated View: Subscription & Licensing Plans */}
        {currentStep === 'pricing' && (
          <PricingPlansModal
            onPlanActivated={(status) => {
              setLicenseStatus(status);
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 select-none">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <img
              src="/app-logo.jpg"
              alt="AutoForm AI Logo"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-amber-400 shadow-2xs inline-block"
            />
            <span className="font-bold text-slate-800">AutoForm AI</span>
            <span>•</span>
            <span>जन सेवा केंद्र (CSC) व साइबर कैफे डिजिटल सेवा केंद्र</span>
            <span>•</span>
            <span className="text-blue-700 font-semibold">100% प्रामाणिक एवं सुरक्षित ह्यूमन-इन-द-लूप ऑटो-फ़िलर</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Powered by Google Gemini 3.8 Flash AI OCR • आधार, पैन एवं 10वीं/12वीं अंकपत्र से वास्तविक डेटा निष्कर्षण।
          </p>

          {/* Secret 7-tap Owner Control Room Entry Trigger */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-center">
            <button
              id="the-insaniyat-secret-trigger"
              type="button"
              onClick={() => {
                const now = Date.now();
                // Reset counter if gap is > 3 seconds
                if (now - lastTapTime > 3000) {
                  setTapCount(1);
                } else {
                  const nextCount = tapCount + 1;
                  setTapCount(nextCount);
                  if (nextCount >= 7) {
                    setTapCount(0);
                    setEnteredPassword('');
                    setPasswordError(false);
                    setShowPasswordDialog(true);
                  }
                }
                setLastTapTime(now);
              }}
              title="Presented By The-Insaniyat"
              className="text-[10px] tracking-widest text-slate-400 hover:text-amber-600 transition-colors uppercase font-mono font-bold cursor-pointer py-1 px-3 rounded-md active:scale-95"
            >
              PRESENTED BY THE-INSANIYAT
            </button>
          </div>
        </div>
      </footer>

      {/* Secret Password Prompt Dialog */}
      {showPasswordDialog && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 text-white shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center">
                  🔒
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">ओनर सुरक्षा सत्यापन (Owner Access)</h3>
                  <span className="text-[10px] text-slate-400">THE-INSANIYAT CONTROL ROOM</span>
                </div>
              </div>
              <button
                onClick={() => setShowPasswordDialog(false)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300">
              कंट्रोल रूम में प्रवेश करने के लिए ओनर सीक्रेट पासवर्ड दर्ज करें:
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!enteredPassword.trim()) return;
                setIsVerifyingPassword(true);
                setPasswordError(false);
                setPasswordErrorMsg('');
                try {
                  const res = await fetch('/api/owner/verify-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: enteredPassword.trim() }),
                  });
                  const data = await res.json();
                  if (res.ok && data.authorized) {
                    if (data.token) {
                      try {
                        sessionStorage.setItem('autoform_owner_auth_token', data.token);
                      } catch (e) {
                        console.error(e);
                      }
                      setOwnerAuthToken(data.token);
                    }
                    setShowPasswordDialog(false);
                    setShowControlRoom(true);
                    setPasswordError(false);
                    setEnteredPassword('');
                  } else {
                    setPasswordError(true);
                    setPasswordErrorMsg(data.message || 'गलत पासवर्ड! सही ओनर पासवर्ड दर्ज करें।');
                  }
                } catch (err) {
                  setPasswordError(true);
                  setPasswordErrorMsg('सर्वर से संपर्क विफल। कृपया बाद में प्रयास करें।');
                } finally {
                  setIsVerifyingPassword(false);
                }
              }}
              className="space-y-3"
            >
              <div>
                <input
                  type="password"
                  autoFocus
                  required
                  value={enteredPassword}
                  onChange={(e) => {
                    setEnteredPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                  }}
                  placeholder="गुप्त पासवर्ड दर्ज करें..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {passwordError && (
                  <p className="text-xs text-red-400 font-bold mt-1.5 flex items-center gap-1">
                    <span>✕ {passwordErrorMsg || 'गलत पासवर्ड! सही ओनर पासवर्ड दर्ज करें।'}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPasswordDialog(false)}
                  className="w-1/3 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs font-bold hover:bg-slate-800"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingPassword}
                  className="w-2/3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-black shadow-md flex items-center justify-center gap-1.5"
                >
                  <span>{isVerifyingPassword ? 'जांच हो रही है...' : 'प्रवेश करें (Enter Control Room) ➔'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Control Room Modal */}
      <OwnerControlRoomModal
        isOpen={showControlRoom}
        onClose={() => setShowControlRoom(false)}
        onSettingsUpdated={(newSettings) => setOwnerSettings(newSettings)}
        ownerAuthToken={ownerAuthToken}
      />
    </div>
  );
}

