import React from 'react';
import { 
  FileText, 
  Sparkles, 
  Chrome, 
  CheckCircle2, 
  UserCheck, 
  RotateCcw,
  Zap,
  LayoutGrid,
  CheckSquare,
  Eye,
  ExternalLink,
  Users,
  Flame,
  Crown
} from 'lucide-react';
import { CandidateProfile, LicenseStatus } from '../types';

export type AppNavStep = 
  | 'services' 
  | 'eligibility' 
  | 'upload' 
  | 'preview' 
  | 'portal_assist' 
  | 'client_records' 
  | 'extension'
  | 'pricing';

interface NavbarProps {
  currentStep: AppNavStep;
  setCurrentStep: (step: AppNavStep) => void;
  profile: CandidateProfile;
  hasSelectedService: boolean;
  savedCount?: number;
  licenseStatus?: LicenseStatus;
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentStep,
  setCurrentStep,
  profile,
  hasSelectedService,
  savedCount = 0,
  licenseStatus,
  onReset,
}) => {
  const isProfileLoaded = Boolean(profile.candidateName);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top tricolor micro-stripe */}
      <div className="h-1 w-full bg-linear-to-r from-orange-500 via-white to-emerald-600"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setCurrentStep('services')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative">
              <img
                src="/app-logo.jpg"
                alt="AutoForm AI Logo"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover border-2 border-amber-400 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center text-[9px] text-white font-bold">
                ✓
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">AutoForm <span className="text-blue-600">AI</span></span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">CSC Assistant</span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                सरकारी फॉर्म ऑटो-फ़िलर • 100% प्रामाणिक एवं सुरक्षित
              </p>
            </div>
          </div>

          {/* Navigation Flow Steps (Desktop) */}
          <nav className="hidden xl:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-semibold">
            <button
              id="nav-step-services"
              onClick={() => setCurrentStep('services')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                currentStep === 'services'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>1. सेवा चयन</span>
              <span className="flex items-center gap-0.5 text-[9px] bg-red-100 text-red-700 font-extrabold px-1.5 py-0.2 rounded-full">
                <Flame className="w-2.5 h-2.5 animate-pulse" />
                Live
              </span>
            </button>

            <button
              id="nav-step-eligibility"
              disabled={!hasSelectedService}
              onClick={() => setCurrentStep('eligibility')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                currentStep === 'eligibility'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              2. पात्रता विवरण
            </button>

            <button
              id="nav-step-upload"
              disabled={!hasSelectedService}
              onClick={() => setCurrentStep('upload')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                currentStep === 'upload'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              3. दस्तावेज़ OCR
            </button>

            <button
              id="nav-step-preview"
              disabled={!hasSelectedService}
              onClick={() => setCurrentStep('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                currentStep === 'preview'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              4. डेटा सत्यापन
            </button>

            <button
              id="nav-step-portal-assist"
              disabled={!hasSelectedService}
              onClick={() => setCurrentStep('portal_assist')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                currentStep === 'portal_assist'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              5. पोर्टल ऑटो-फ़िलर
            </button>
          </nav>

          {/* Right Action: Candidate Status, Demo Button & Records */}
          <div className="flex items-center gap-2">
            <button
              id="nav-tab-records"
              onClick={() => setCurrentStep('client_records')}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                currentStep === 'client_records'
                  ? 'bg-blue-50 text-blue-800 border-blue-300'
                  : 'text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>ग्राहक रिकॉर्ड</span>
              {savedCount > 0 && (
                <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-extrabold">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              id="nav-tab-extension"
              onClick={() => setCurrentStep('extension')}
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                currentStep === 'extension'
                  ? 'bg-purple-50 text-purple-800 border-purple-300'
                  : 'text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Chrome className="w-3.5 h-3.5 text-purple-600" />
              <span>एक्सटेंशन</span>
            </button>

            {/* Pricing & License Plan Button */}
            <button
              id="nav-tab-pricing"
              onClick={() => setCurrentStep('pricing')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${
                currentStep === 'pricing'
                  ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-xs'
                  : licenseStatus?.isLicensed
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-linear-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 border-amber-400 shadow-xs'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{licenseStatus?.isLicensed ? '✓ प्रो प्लान एक्टिव' : '⚡ प्लान खरीदें / अनलॉक'}</span>
            </button>

            {isProfileLoaded && (
              <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg">
                <UserCheck className="w-4 h-4 text-blue-700" />
                <div className="text-left">
                  <div className="text-xs font-bold text-blue-900 leading-tight truncate max-w-[100px] sm:max-w-[130px]">
                    {profile.candidateName}
                  </div>
                  <span className="text-[10px] text-emerald-700 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-2.5 h-2.5" /> सत्यापित
                  </span>
                </div>
                <button
                  onClick={onReset}
                  title="Clear & Reset Profile"
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="xl:hidden flex items-center overflow-x-auto py-2 gap-1.5 border-t border-slate-100 text-xs font-medium scrollbar-none">
          <button
            onClick={() => setCurrentStep('services')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold ${currentStep === 'services' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            1. सेवाएं
          </button>
          <button
            disabled={!hasSelectedService}
            onClick={() => setCurrentStep('eligibility')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold disabled:opacity-40 ${currentStep === 'eligibility' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            2. पात्रता
          </button>
          <button
            disabled={!hasSelectedService}
            onClick={() => setCurrentStep('upload')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold disabled:opacity-40 ${currentStep === 'upload' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            3. OCR स्कैन
          </button>
          <button
            disabled={!hasSelectedService}
            onClick={() => setCurrentStep('preview')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold disabled:opacity-40 ${currentStep === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            4. डेटा सत्यापन
          </button>
          <button
            disabled={!hasSelectedService}
            onClick={() => setCurrentStep('portal_assist')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold disabled:opacity-40 ${currentStep === 'portal_assist' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            5. पोर्टल ऑटो-फ़िलर
          </button>
          <button
            onClick={() => setCurrentStep('client_records')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold ${currentStep === 'client_records' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            ग्राहक रिकॉर्ड
          </button>
          <button
            onClick={() => setCurrentStep('extension')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold ${currentStep === 'extension' ? 'bg-purple-600 text-white' : 'text-slate-600 bg-slate-100'}`}
          >
            एक्सटेंशन
          </button>
          <button
            onClick={() => setCurrentStep('pricing')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-bold ${currentStep === 'pricing' ? 'bg-amber-400 text-amber-950' : 'text-amber-900 bg-amber-100'}`}
          >
            ⚡ प्लान / लाइसेंस
          </button>
        </div>
      </div>
    </header>
  );
};
