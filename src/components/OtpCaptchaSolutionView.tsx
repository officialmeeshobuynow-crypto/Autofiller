import React, { useState } from 'react';
import { 
  ShieldCheck, 
  KeyRound, 
  Eye, 
  Sparkles, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  HelpCircle,
  FileCheck2,
  Lock,
  Zap,
  ArrowRight
} from 'lucide-react';
import { CandidateProfile } from '../types';

interface OtpCaptchaSolutionViewProps {
  profile: CandidateProfile;
  onGoToAutoFill: () => void;
}

export const OtpCaptchaSolutionView: React.FC<OtpCaptchaSolutionViewProps> = ({
  profile,
  onGoToAutoFill,
}) => {
  // Captcha Simulator State
  const sampleCaptchas = [
    { text: '7K9X2B', bg: 'linear-gradient(45deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)' },
    { text: 'W48M3P', bg: 'linear-gradient(135deg, #f1f5f9 25%, #e2e8f0 50%, #f8fafc 75%)' },
    { text: '984RT2', bg: 'linear-gradient(90deg, #e2e8f0 0%, #cbd5e1 50%, #f1f5f9 100%)' },
  ];
  const [currentCaptchaIdx, setCurrentCaptchaIdx] = useState(0);
  const [captchaInputValue, setCaptchaInputValue] = useState('');
  const [isSolvingCaptcha, setIsSolvingCaptcha] = useState(false);
  const [captchaSolvedNotice, setCaptchaSolvedNotice] = useState<string | null>(null);

  // OTP WhatsApp Simulator State
  const [otpSent, setOtpSent] = useState(false);
  const [customerOtpInput, setCustomerOtpInput] = useState('');
  const [portalOtpValue, setPortalOtpValue] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'bot' | 'customer'; text: string; time: string }>>([]);

  // Solve Captcha via AI
  const handleSolveCaptcha = async () => {
    setIsSolvingCaptcha(true);
    setCaptchaSolvedNotice(null);

    // Simulate AI Vision analysis or call backend
    setTimeout(() => {
      const solved = sampleCaptchas[currentCaptchaIdx].text;
      setCaptchaInputValue(solved);
      setIsSolvingCaptcha(false);
      setCaptchaSolvedNotice(`✅ Gemini Vision AI ने कैप्चा पहचान कर भर दिया: "${solved}"`);
    }, 600);
  };

  const handleNextCaptcha = () => {
    setCurrentCaptchaIdx((prev) => (prev + 1) % sampleCaptchas.length);
    setCaptchaInputValue('');
    setCaptchaSolvedNotice(null);
  };

  // Simulate Portal Sending OTP & WhatsApp Relay
  const handleTriggerPortalOtp = () => {
    setOtpSent(true);
    setOtpVerified(false);
    setCustomerOtpInput('');
    setPortalOtpValue('');

    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    (window as any).__MOCK_CURRENT_OTP__ = randomOtp;

    const botMsg = `नमस्ते ${profile.candidateName || 'राहुल जी'}! ई-डिस्ट्रिक्ट पोर्टल पर आपका जाति/आय प्रमाण पत्र भरा जा रहा है। आपके रजिस्टर्ड मोबाइल नंबर पर एक OTP भेजा गया है। कृपया वह 6-अंकों का OTP यहाँ दर्ज करें।`;

    setChatMessages([
      {
        sender: 'bot',
        text: botMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleCustomerSendOtp = () => {
    if (!customerOtpInput.trim()) return;

    const newChat = [
      ...chatMessages,
      {
        sender: 'customer' as const,
        text: customerOtpInput,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];

    setChatMessages(newChat);

    // AutoForm Extension catches the OTP and fills the portal box
    setTimeout(() => {
      setPortalOtpValue(customerOtpInput);
      setOtpVerified(true);
    }, 500);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Hero Header */}
      <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>100% Legal & Compliant Workflow (IT Act 2000 & UIDAI Standards)</span>
        </div>
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight mb-2">
          OTP और CAPTCHA की दो बड़ी चुनौतियों का कानूनी और ऑटोमैटिक समाधान
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
          सरकारी पोर्टल (जैसे UP e-District, e-Sathi, SSC, RTPS Bihar) पर जाति, आय, निवास प्रमाण पत्र भरते समय सुरक्षा के लिए कैप्चा और मोबाइल/आधार ओटीपी मांगा जाता है। जानिए AutoForm AI इन दोनों चरणों को बिना किसी गैर-कानूनी तरीके के, ग्राहक की सहमति से कैसे स्वचालित करता है।
        </p>
      </div>

      {/* Comparison & Legal Clarity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>गलत या गैर-कानूनी तरीका (जो पोर्टल ब्लॉक कर देते हैं):</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            ओटीपी को किसी हैकिंग टूल से बाईपास करना गैर-कानूनी (IT Act Sec 43/66) है और सरकारी सर्वर का फायरवॉल तुरंत ऐसे आवेदन और आईपी को ब्लॉक कर देता है।
          </p>
        </div>

        <div className="bg-white rounded-xl border border-emerald-300 p-5 shadow-xs space-y-2.5 bg-emerald-50/20">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>AutoForm AI का कानूनी तरीका (Approved 2FA Relay):</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            ग्राहक को वास्तविक समय में स्वचालित व्हाट्सएप संदेश जाता है, ग्राहक खुद ओटीपी रिप्लाई करता है और एक्सटेंशन उसे 0.5 सेकंड में पोर्टल में भरकर फाइनल सबमिट कर देता है।
          </p>
        </div>
      </div>

      {/* Interactive Tool 1: CAPTCHA Solver Demo */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 uppercase">
              चुनौती 1: कैप्चा (CAPTCHA)
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              AI Vision द्वारा सरकारी पोर्टल कैप्चा का स्वतः समाधान
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Gemini 3.8 Flash OCR Vision</span>
        </div>

        <p className="text-xs text-slate-600">
          ई-डिस्ट्रिक्ट या एसएससी पोर्टल पर आने वाले कैप्चा को क्रोम एक्सटेंशन की मदद से AI स्कैन करता है और बिना किसी मानवीय टाइपिंग के कैप्चा बॉक्स में स्वतः भर देता है:
        </p>

        {/* Live Simulator Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-w-xl mx-auto space-y-4">
          <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span>पोर्टल का लाइव कैप्चा बॉक्स:</span>
            <button
              onClick={handleNextCaptcha}
              className="text-[11px] text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold"
            >
              <RefreshCw className="w-3 h-3" /> दूसरा कैप्चा बदलें
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Distorted Captcha Visual */}
            <div
              className="px-6 py-3 rounded-lg border-2 border-slate-300 font-mono text-2xl font-black tracking-widest text-slate-800 select-none shadow-inner"
              style={{
                background: sampleCaptchas[currentCaptchaIdx].bg,
                textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                letterSpacing: '0.3em',
              }}
            >
              {sampleCaptchas[currentCaptchaIdx].text}
            </div>

            {/* AI Auto-Solve Button */}
            <button
              onClick={handleSolveCaptcha}
              disabled={isSolvingCaptcha}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 shrink-0 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isSolvingCaptcha ? 'AI पढ़ रहा है...' : 'AI से कैप्चा सुलझाएं'}</span>
            </button>
          </div>

          {/* Form Captcha Input Field */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              पोर्टल इनपुट फील्ड (Captcha Input):
            </label>
            <input
              type="text"
              readOnly
              value={captchaInputValue}
              placeholder="यहाँ कैप्चा स्वतः भरेगा..."
              className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold text-base text-blue-900 text-center tracking-widest shadow-inner"
            />
          </div>

          {captchaSolvedNotice && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{captchaSolvedNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Tool 2: OTP Relay Bridge Demo */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase">
              चुनौती 2: ओटीपी (OTP - Mobile & Aadhaar)
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              WhatsApp OTP Bridge: ग्राहक से सुरक्षित व त्वरित ओटीपी रिले
            </h3>
          </div>
          <span className="text-xs text-emerald-600 font-semibold">100% Consent-Based Automation</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          जब पोर्टल (e-District / Aadhaar e-KYC) ग्राहक के फोन पर OTP भेजता है, तो आपको ग्राहक को बार-बार कॉल करने की आवश्यकता नहीं होती। AutoForm AI का बॉट ग्राहक को सीधे व्हाट्सएप पर पिंग करता है। जैसे ही ग्राहक चैट में 6 अंकों का OTP टाइप करता है, पोर्टल में OTP अपने आप भर जाता है:
        </p>

        {/* 2-Column Live Simulator */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          
          {/* Column A: Portal OTP Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-blue-600" />
                <span>सरकारी पोर्टल (e-District Tab)</span>
              </span>
              <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-semibold">
                Live Tab
              </span>
            </div>

            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-2 text-xs">
              <div className="font-semibold text-slate-700">
                प्रमाण पत्र आवेदन: <span className="text-blue-600">जाति प्रमाण पत्र (e-District)</span>
              </div>
              <div className="text-slate-500 text-[11px]">
                आवेदक: <strong>{profile.candidateName || 'Rahul Verma'}</strong> (+91 {profile.mobileNumber || '9876543210'})
              </div>

              <button
                onClick={handleTriggerPortalOtp}
                className="w-full mt-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>1. पोर्टल से OTP भेजें (Send Portal OTP)</span>
              </button>
            </div>

            {otpSent && (
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                <label className="block text-[11px] font-bold text-slate-700">
                  पोर्टल का OTP इनपुट बॉक्स:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={portalOtpValue}
                    placeholder="वैटिंग फॉर व्हाट्सएप रिप्लाई..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-center font-mono font-bold text-base text-emerald-800 tracking-widest"
                  />
                </div>

                {otpVerified ? (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded text-[11px] text-emerald-800 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>OTP सत्यापित! फॉर्म तुरंत सबमिट हो गया।</span>
                  </div>
                ) : (
                  <div className="text-[11px] text-amber-700 flex items-center gap-1 animate-pulse">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>व्हाट्सएप से ग्राहक के रिप्लाई का इंतजार...</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Column B: Customer's WhatsApp Chat Box Simulator */}
          <div className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-4 space-y-3 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>ग्राहक का WhatsApp (Customer Chat)</span>
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                Online
              </span>
            </div>

            {/* Chat message bubbles */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 flex-1 py-1">
              {chatMessages.length === 0 ? (
                <div className="text-center text-slate-400 text-xs py-8 italic">
                  बाईं ओर "पोर्टल से OTP भेजें" बटन दबाकर टेस्ट करें।
                </div>
              ) : (
                chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl text-xs max-w-[85%] leading-relaxed ${
                      msg.sender === 'bot'
                        ? 'bg-white border border-slate-200 text-slate-800 mr-auto'
                        : 'bg-emerald-600 text-white ml-auto font-mono font-bold text-right'
                    }`}
                  >
                    <div>{msg.text}</div>
                    <div className="text-[9px] text-slate-400 mt-1">{msg.time}</div>
                  </div>
                ))
              )}
            </div>

            {/* Customer Reply input */}
            {otpSent && !otpVerified && (
              <div className="pt-2 border-t border-emerald-200 flex items-center gap-2">
                <input
                  type="text"
                  value={customerOtpInput}
                  onChange={(e) => setCustomerOtpInput(e.target.value)}
                  placeholder="उदा. 482910 टाइप करें"
                  className="flex-1 bg-white border border-emerald-300 rounded-lg p-2 text-xs font-mono font-semibold focus:outline-emerald-600"
                />
                <button
                  onClick={handleCustomerSendOtp}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs"
                >
                  <span>भेजें</span>
                  <Send className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Complete Step-by-Step Flow: Jati, Aay, Niwas Praman Patra */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-blue-600" />
          <span>जाति, आय, निवास प्रमाण पत्र का एंड-टू-एंड प्रोसेस (Complete Flow):</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <span className="text-[10px] font-bold text-blue-600 block">चरण 1: दस्तावेज़ स्कैनर</span>
            <div className="font-bold text-slate-800">डेटा ऑटो-एक्सट्रैक्ट</div>
            <p className="text-slate-500 text-[11px] leading-normal">
              ग्राहक का आधार/राशन कार्ड अपलोड होते ही नाम (हिन्दी/अंग्रेजी), पिता, तहसील, गांव और आय स्वतः निकल आती है।
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <span className="text-[10px] font-bold text-blue-600 block">चरण 2: क्रोम एक्सटेंशन</span>
            <div className="font-bold text-slate-800">ई-डिस्ट्रिक्ट ऑटो-फिल</div>
            <p className="text-slate-500 text-[11px] leading-normal">
              असली edistrict.up.gov.in पोर्टल पर जाकर 1-क्लिक करते ही सभी 20+ फील्ड्स 1 सेकंड में भर जाती हैं।
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <span className="text-[10px] font-bold text-emerald-600 block">चरण 3: कैप्चा व OTP</span>
            <div className="font-bold text-slate-800">AI Vision + WhatsApp</div>
            <p className="text-slate-500 text-[11px] leading-normal">
              कैप्चा AI द्वारा पढ़ लिया जाता है और OTP ग्राहक के व्हाट्सएप से रिले होकर स्वतः सबमिट हो जाता है।
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <span className="text-[10px] font-bold text-emerald-600 block">चरण 4: रसीद डिस्पैच</span>
            <div className="font-bold text-slate-800">व्हाट्सएप पर पावती</div>
            <p className="text-slate-500 text-[11px] leading-normal">
              पोर्टल की आधिकारिक आवेदन संख्या (Application No) तुरंत कैप्चर होकर ग्राहक के व्हाट्सएप पर पावती रसीद चली जाती है।
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onGoToAutoFill}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md text-xs transition-all"
          >
            <span>लाइव फॉर्म ऑटो-फिल करके देखें</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
