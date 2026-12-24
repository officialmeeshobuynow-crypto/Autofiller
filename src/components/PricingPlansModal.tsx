import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Check, 
  Sparkles, 
  Lock, 
  Key, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  QrCode, 
  ExternalLink,
  Copy,
  Zap,
  PhoneCall,
  Crown,
  Upload,
  Image as ImageIcon,
  Smartphone,
  Gift
} from 'lucide-react';
import { 
  getActiveSubscriptionPlans, 
  SubscriptionPlan, 
  DEMO_VERIFIED_KEYS,
  FREE_STARTER_KEY 
} from '../data/subscriptionPlans';
import { getStoredLicense, verifyLicenseKey, clearLicense } from '../utils/licenseManager';
import { LicenseStatus } from '../types';
import { getOwnerSettings, addPaymentRequest } from '../data/ownerControlStore';

interface PricingPlansModalProps {
  onPlanActivated?: (status: LicenseStatus) => void;
  onClose?: () => void;
}

export const PricingPlansModal: React.FC<PricingPlansModalProps> = ({
  onPlanActivated,
  onClose,
}) => {
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>(getStoredLicense());
  const [inputKey, setInputKey] = useState('');
  const [operatorName, setOperatorName] = useState('CSC Operator');
  const [centerName, setCenterName] = useState('CSC / Cyber Cafe Digital Seva');
  const [activationMsg, setActivationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Dynamic Plans from Owner Control Room (1 Free + 2 Paid, customizable)
  const [plans, setPlans] = useState<SubscriptionPlan[]>(getActiveSubscriptionPlans());

  // Live Owner Settings (Dynamic PhonePe & QR code)
  const ownerSettings = getOwnerSettings();

  // Selected plan for payment modal
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<SubscriptionPlan | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cscCenter, setCscCenter] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState<boolean>(false);
  const [submittedReqId, setSubmittedReqId] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Handle License Activation
  const handleActivate = async (keyToUse?: string) => {
    const key = keyToUse || inputKey;
    const res = await verifyLicenseKey(key, operatorName, centerName);
    if (res.success && res.record) {
      setActivationMsg({ type: 'success', text: res.message });
      const newStatus = getStoredLicense();
      setLicenseStatus(newStatus);
      if (onPlanActivated) onPlanActivated(newStatus);
    } else {
      setActivationMsg({ type: 'error', text: res.message });
    }
  };

  // Instant 1-Click Free Plan Activation
  const handleActivateFreePlan = async (freePlan: SubscriptionPlan) => {
    const res = await verifyLicenseKey(FREE_STARTER_KEY, operatorName || 'CSC VLE Operator', centerName || 'CSC Digital Seva');
    if (res.success) {
      setActivationMsg({ type: 'success', text: `बधाई हो! ${freePlan.name} (निःशुल्क) सफलतापूर्वक सक्रिय हो गया है।` });
      const newStatus = getStoredLicense();
      setLicenseStatus(newStatus);
      if (onPlanActivated) onPlanActivated(newStatus);
    } else {
      setActivationMsg({ type: 'error', text: res.message });
    }
  };


  // Handle Logout/Remove License
  const handleRemoveLicense = () => {
    if (confirm('क्या आप इस कंप्यूटर से सक्रिय प्लान हटाना चाहते हैं?')) {
      clearLicense();
      setLicenseStatus({ isLicensed: false });
      setActivationMsg(null);
    }
  };

  // Handle Screenshot file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setScreenshotBase64(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit Payment Screenshot & UTR to Owner Control Room
  const handleSubmitPaymentToOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanForPayment) return;

    if (!utrNumber.trim()) {
      alert('कृपया 12 अंकों का UTR / Transaction Reference Number अवश्य दर्ज करें।');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newReq = addPaymentRequest({
        customerName: customerName || 'CSC Operator',
        customerPhone: customerPhone || '9835xxxxxx',
        cscCenterName: cscCenter || 'CSC Digital Seva',
        planId: selectedPlanForPayment.id,
        planName: selectedPlanForPayment.name,
        amount: selectedPlanForPayment.price,
        utrNumber: utrNumber.trim(),
        screenshotBase64: screenshotBase64 || undefined,
        notes: `PhonePe/QR payment for ${selectedPlanForPayment.name}`
      });

      setSubmittedReqId(newReq.id);
      setIsSubmitting(false);
      setRequestSubmitted(true);
    }, 900);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Top Announcement Banner from Owner */}
      {ownerSettings.showAnnouncement && ownerSettings.announcementText && (
        <div className="bg-linear-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-2xl shadow-sm flex items-center justify-between text-xs gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 fill-slate-950" />
            <span>{ownerSettings.announcementText}</span>
          </div>
          <span className="hidden sm:inline-block bg-slate-950 text-amber-400 text-[10px] px-2 py-0.5 rounded-full font-black uppercase">
            Official Owner Notice
          </span>
        </div>
      )}

      {/* Top Hero Banner */}
      <div className="relative overflow-hidden bg-linear-to-r from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>CSC & Cyber Cafe Professional Licensing</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
              AutoForm AI <span className="text-amber-400">प्लान एवं सब्सक्रिप्शन सिस्टम</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              निःशुल्क फ्री प्लान से शुरुआत करें या अनलिमिटेड ऑटो-फिल हेतु प्रो प्लान चुनें। PhonePe / QR Code पर सीधे ओनर को पेमेंट करके तुरंत लाइसेंस की प्राप्त करें।
            </p>
          </div>

          {/* Current Status Widget */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 shrink-0 text-center sm:text-right min-w-[240px]">
            <div className="text-xs text-slate-400 mb-1">वर्तमान लाइसेंस स्थिति:</div>
            {licenseStatus.isLicensed ? (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400 text-xs font-black">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>सक्रिय ({licenseStatus.planName})</span>
                </div>
                <div className="text-sm font-bold text-white">{licenseStatus.planName}</div>
                <div className="text-[11px] text-slate-300 font-mono">
                  कुंजी: {licenseStatus.licenseKey?.substring(0, 14)}...
                </div>
                <button
                  onClick={handleRemoveLicense}
                  className="text-[11px] text-red-400 hover:text-red-300 underline font-medium"
                >
                  लाइसेंस हटाएं
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-400 text-xs font-black">
                  <Lock className="w-3.5 h-3.5 text-red-400" />
                  <span>अनलॉक्ड नहीं है (Locked)</span>
                </div>
                <div className="text-xs text-slate-300">फ्री प्लान एक्टिवेट करें या प्रो खरीदें</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Activation Bar (If user already received a key from owner control room) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                क्या आपके पास ओनर द्वारा स्वीकृत लाइसेंस कुंजी है? (Activate Approved Key)
              </h2>
              <p className="text-xs text-slate-500">
                ओनर कंट्रोल रूम से स्वीकृत होने पर मिली कुंजी यहां दर्ज करें और 1 सेकंड में एक्सटेंशन अनलॉक करें।
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value.toUpperCase())}
              placeholder="लाइसेंस कुंजी दर्ज करें (उदा. AUTOFORM-PRO-2026-BIHAR)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-xs font-mono font-bold uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <input
              type="text"
              value={operatorName}
              onChange={(e) => setOperatorName(e.target.value)}
              placeholder="ऑपरेटर / केंद्र का नाम"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <button
              onClick={() => handleActivate()}
              className="w-full h-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>सत्यापित व एक्टिवेट करें</span>
            </button>
          </div>
        </div>

        {/* Verified Instant Keys */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 text-[11px] font-medium">त्वरित सक्रियता हेतु प्रमाणित कुंजियां:</span>
          {Object.entries(DEMO_VERIFIED_KEYS).map(([k, val]) => (
            <button
              key={k}
              onClick={() => {
                setInputKey(k);
                handleActivate(k);
              }}
              className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-[11px] hover:bg-amber-100 font-semibold"
            >
              🔑 {k} ({val.planName})
            </button>
          ))}
        </div>

        {/* Feedback message */}
        {activationMsg && (
          <div
            className={`mt-4 p-3.5 rounded-xl text-xs flex items-center gap-2.5 ${
              activationMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-red-50 text-red-900 border border-red-200'
            }`}
          >
            {activationMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-semibold">{activationMsg.text}</span>
          </div>
        )}
      </div>

      {/* Subscription Plans Grid: 1 FREE + 2 PAID */}
      <div>
        <div className="text-center max-w-xl mx-auto mb-8 space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            CSC व साइबर कैफे ऑपरेटर सब्सक्रिप्शन प्लान्स
          </h2>
          <p className="text-xs text-slate-600">
            1 निःशुल्क फ्री प्लान + 2 प्रो प्लान्स (ओनर कंट्रोल रूम से पूर्णतः कस्टमाइजेबल)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentActive = licenseStatus.planId === plan.id && licenseStatus.isLicensed;
            const isFree = plan.price === 0 || plan.isFree;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 transition-all flex flex-col justify-between ${
                  isFree
                    ? 'bg-emerald-50/40 border-2 border-emerald-500 shadow-lg shadow-emerald-500/5'
                    : plan.popular
                    ? 'bg-white border-2 border-blue-600 shadow-xl shadow-blue-500/10 scale-100 md:-translate-y-1'
                    : 'bg-white border border-slate-200 shadow-sm hover:shadow-md'
                }`}
              >
                {plan.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 font-black text-[10px] uppercase tracking-wider rounded-full shadow-md ${
                    isFree 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-linear-to-r from-amber-500 to-amber-600 text-slate-950'
                  }`}>
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                      {isFree && <Gift className="w-4 h-4 text-emerald-600 shrink-0" />}
                      <span>{plan.name}</span>
                    </h3>
                    <p className="text-xs text-slate-500">{plan.nameHindi}</p>
                  </div>

                  <div className="flex items-baseline gap-2 pt-2 border-t border-slate-100">
                    <span className="text-3xl font-black text-slate-950">
                      {isFree ? '₹0 (मुफ़्त)' : `₹${plan.price}`}
                    </span>
                    {plan.originalPrice > 0 && (
                      <span className="text-xs text-slate-400 line-through">₹{plan.originalPrice}</span>
                    )}
                    <span className="text-xs text-slate-600 font-semibold">/ {plan.billingPeriod}</span>
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-700 leading-relaxed">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  {isCurrentActive ? (
                    <div className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs text-center border border-emerald-200">
                      ✓ वर्तमान में सक्रिय (Active)
                    </div>
                  ) : isFree ? (
                    <button
                      onClick={() => handleActivateFreePlan(plan)}
                      className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>मुफ़्त में तुरंत एक्टिवेट करें (1-Click Free)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedPlanForPayment(plan);
                        setRequestSubmitted(false);
                        setScreenshotBase64('');
                        setScreenshotName('');
                        setUtrNumber('');
                      }}
                      className={`w-full py-3 rounded-xl font-extrabold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        plan.popular
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>PhonePe / QR से खरीदें (₹{plan.price})</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Customer PhonePe / QR Code Payment & Screenshot Upload */}
      {selectedPlanForPayment && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in duration-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                  आधिकारिक भुगतान एवं कंट्रोल रूम सत्यापन
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {selectedPlanForPayment.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPlanForPayment(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {requestSubmitted ? (
              /* Success State: Request Sent to Owner Control Room */
              <div className="space-y-4 text-center py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-slate-900">
                    पेमेंट स्क्रीनशॉट सफलतापूर्वक भेज दिया गया!
                  </h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    आपकी भुगतान संख्या (Request ID: <strong className="text-slate-900 font-mono">{submittedReqId}</strong>) हमारे <strong>ओनर कंट्रोल रूम (Control Room)</strong> को प्राप्त हो गई है।
                  </p>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-2 text-xs">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>आगे क्या होगा?</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-amber-900 text-[11px]">
                    <li>ओनर आपके PhonePe/UTR और स्क्रीनशॉट की जांच करेंगे।</li>
                    <li>स्वीकृत होते ही आपको लाइसेंस की एसएमएस/व्हाट्सएप अथवा स्क्रीन पर मिल जाएगी।</li>
                    <li>त्वरित संपर्क हेतु: <strong>{ownerSettings.supportPhone}</strong></li>
                  </ul>
                </div>

                <button
                  onClick={() => setSelectedPlanForPayment(null)}
                  className="w-full py-3 rounded-xl bg-blue-600 text-white font-black text-xs shadow-md hover:bg-blue-700"
                >
                  ठीक है, मुख्य पेज पर लौटें
                </button>
              </div>
            ) : (
              /* PhonePe & QR Code Form */
              <form onSubmit={handleSubmitPaymentToOwner} className="space-y-4">
                {/* Amount Pill */}
                <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="text-xs text-amber-900 font-medium">कुल देय राशि (Amount to Pay):</div>
                    <div className="text-2xl font-black text-slate-950">₹{selectedPlanForPayment.price}</div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <div>वैधता: {selectedPlanForPayment.billingPeriod}</div>
                    <div className="text-emerald-700 font-bold">100% प्रामाणिक सेवा</div>
                  </div>
                </div>

                {/* Owner's PhonePe & QR Box */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-purple-600" />
                    <span>ओनर का PhonePe नंबर / QR Code</span>
                  </div>

                  {/* Dynamic QR Code Display */}
                  <div className="w-40 h-40 mx-auto bg-white p-2 rounded-2xl border-2 border-dashed border-slate-300 shadow-xs flex flex-col items-center justify-center overflow-hidden">
                    {ownerSettings.qrCodeImageUrl ? (
                      <img 
                        src={ownerSettings.qrCodeImageUrl} 
                        alt="Owner Payment QR Code" 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <>
                        <QrCode className="w-28 h-28 text-slate-900" />
                        <span className="text-[9px] text-slate-500 font-bold mt-1">PhonePe / UPI QR</span>
                      </>
                    )}
                  </div>

                  {/* PhonePe Number & UPI ID Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-purple-50 border border-purple-200 rounded-xl text-left">
                      <div className="text-[10px] text-purple-700 font-bold uppercase">PhonePe Number:</div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="font-mono font-black text-slate-900">{ownerSettings.phonePeNumber}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(ownerSettings.phonePeNumber)}
                          className="text-purple-600 hover:text-purple-800 text-[10px] font-bold"
                        >
                          कॉपी
                        </button>
                      </div>
                    </div>

                    <div className="p-2 bg-blue-50 border border-blue-200 rounded-xl text-left">
                      <div className="text-[10px] text-blue-700 font-bold uppercase">UPI ID:</div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="font-mono font-black text-slate-900 truncate max-w-[120px]">{ownerSettings.upiId}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(ownerSettings.upiId)}
                          className="text-blue-600 hover:text-blue-800 text-[10px] font-bold"
                        >
                          कॉपी
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Details Inputs */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        आपका नाम (Customer Name):
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="उदा. राहुल कुमार"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        मोबाइल / व्हाट्सएप नंबर:
                      </label>
                      <input
                        type="text"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="उदा. 9835xxxxxx"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      CSC केंद्र / साइबर कैफे का नाम:
                    </label>
                    <input
                      type="text"
                      value={cscCenter}
                      onChange={(e) => setCscCenter(e.target.value)}
                      placeholder="उदा. शिवम डिजिटल सेवा केंद्र, पटना"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* UTR Reference Input */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-900 block mb-1">
                      PhonePe / Bank UTR / Transaction No. (12 अंक): *
                    </label>
                    <input
                      type="text"
                      required
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="उदा. 423987123456"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-400 bg-blue-50/30 text-xs font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Screenshot Upload */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      पेमेंट का स्क्रीनशॉट जोड़ें (Payment Screenshot):
                    </label>
                    <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer bg-slate-50 transition-all">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      {screenshotBase64 ? (
                        <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>स्क्रीनशॉट लोड हो गया: {screenshotName}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Upload className="w-4 h-4 text-slate-400" />
                          <span>गैलरी / कंप्यूटर से स्क्रीनशॉट चुनें</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPlanForPayment(null)}
                    className="w-1/3 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    रद्द करें
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-2/3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>कंट्रोल रूम को भेजा जा रहा है...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>स्क्रीनशॉट व विवरण ओनर को भेजें</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Security Guarantee Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold text-white">100% सुरक्षित एन्क्रिप्शन एवं ओनर गारंटी</div>
            <p className="text-slate-400 text-[11px]">
              भुगतान सीधे ओनर के PhonePe / UPI पर जमा होता है और कंट्रोल रूम से 5-10 मिनट में स्वीकृत किया जाता है।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-300 text-xs font-semibold shrink-0">
          <span className="flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5 text-blue-400" /> ओनर सहायता: {ownerSettings.supportPhone}
          </span>
        </div>
      </div>
    </div>
  );
};
