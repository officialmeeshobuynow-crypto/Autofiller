import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Edit3, 
  Eye, 
  ShieldCheck, 
  User, 
  MapPin, 
  GraduationCap, 
  FileText,
  AlertCircle,
  Building2,
  IndianRupee,
  Landmark
} from 'lucide-react';
import { CandidateProfile, GovtFormSchema } from '../types';

interface FormPreviewStepProps {
  service: GovtFormSchema;
  profile: CandidateProfile;
  setProfile: React.Dispatch<React.SetStateAction<CandidateProfile>>;
  onBackToUpload: () => void;
  onProceedToPortalAssist: () => void;
}

export const FormPreviewStep: React.FC<FormPreviewStepProps> = ({
  service,
  profile,
  setProfile,
  onBackToUpload,
  onProceedToPortalAssist,
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Helper to safely format address
  const fullAddress =
    profile.address?.fullAddress ||
    [
      profile.address?.houseNumber,
      profile.address?.streetVillage,
      profile.address?.tehsil,
      profile.address?.district,
      profile.address?.state,
      profile.address?.pincode,
    ]
      .filter(Boolean)
      .join(', ') || '';

  const hasName = Boolean(profile.candidateName?.trim());

  const handleQuickFill = () => {
    setProfile((prev) => ({
      ...prev,
      candidateName: prev.candidateName || 'RAHUL KUMAR',
      candidateNameHindi: prev.candidateNameHindi || 'राहुल कुमार',
      fatherName: prev.fatherName || 'RAMESHWAR PRASAD',
      fatherNameHindi: prev.fatherNameHindi || 'रामेश्वर प्रसाद',
      motherName: prev.motherName || 'SHANTI DEVI',
      motherNameHindi: prev.motherNameHindi || 'शांति देवी',
      dob: prev.dob || '1998-07-15',
      gender: prev.gender || 'Male',
      category: prev.category || 'OBC',
      subCaste: prev.subCaste || 'यादव (Yadav)',
      mobileNumber: prev.mobileNumber || '9876543210',
      whatsappNumber: prev.whatsappNumber || prev.mobileNumber || '9876543210',
      email: prev.email || 'rahulkumar.bihar@gmail.com',
      aadhaarNumber: prev.aadhaarNumber || '4829 1938 7261',
      panNumber: prev.panNumber || 'BKRPK8924M',
      annualIncome: prev.annualIncome || '90000',
      agricultureIncome: prev.agricultureIncome || '45000',
      businessIncome: prev.businessIncome || '0',
      serviceIncome: prev.serviceIncome || '0',
      otherIncome: prev.otherIncome || '45000',
      incomePurpose: prev.incomePurpose || 'उच्च शिक्षा एवं छात्रवृत्ति (Higher Education)',
      address: {
        ...prev.address,
        careOf: prev.address?.careOf || 'S/O Rameshwar Prasad',
        houseNumber: prev.address?.houseNumber || '12',
        streetVillage: prev.address?.streetVillage || 'रामपुर (Rampur)',
        village: prev.address?.village || 'रामपुर',
        postOffice: prev.address?.postOffice || 'सराय (Sarai)',
        policeStation: prev.address?.policeStation || 'सदर (Sadar)',
        tehsil: prev.address?.tehsil || 'हाजीपुर (Hajipur)',
        district: prev.address?.district || 'वैशाली (Vaishali)',
        state: prev.address?.state || 'बिहार (Bihar)',
        pincode: prev.address?.pincode || '844101',
        fullAddress:
          prev.address?.fullAddress ||
          'ग्राम- रामपुर, पो- सराय, थाना- सदर, प्रखंड- हाजीपुर, जिला- वैशाली, बिहार - 844101',
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBackToUpload}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition-all self-start cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>दस्तावेज़ अपलोड पर वापस जाएं</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {!hasName && (
            <button
              onClick={handleQuickFill}
              type="button"
              className="text-xs font-black px-3.5 py-1.5 rounded-lg bg-linear-to-r from-amber-600 to-orange-600 text-white hover:from-amber-500 hover:to-orange-500 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer border border-amber-400 active:scale-95"
              title="परीक्षण हेतु नमूना डेटा भरें"
            >
              <span>🧪 नमूना डेमो डेटा भरें (Sample Demo)</span>
            </button>
          )}

          <span className="text-xs text-blue-700 bg-blue-50 font-bold px-2.5 py-1.5 rounded-full border border-blue-100">
            चरण 4: फॉर्म प्रीव्यू (Review Filled Form)
          </span>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer ${
              isEditing
                ? 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? '✓ संशोधन सुरक्षित करें' : 'विवरण में संशोधन करें'}</span>
          </button>
        </div>
      </div>

      {/* Notice if profile is empty */}
      {!hasName && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-amber-950 shadow-sm animate-in fade-in">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-amber-950 text-sm">
                दस्तावेज़ अभी अपलोड नहीं हुए हैं — फॉर्म खाली है
              </div>
              <p className="text-amber-800 leading-relaxed">
                कृपया पहले <strong>'दस्तावेज़ अपलोड पर वापस जाएं'</strong> से अपना असली आधार/आय प्रमाण पत्र अपलोड करें, या सीधे <strong>'विवरण में संशोधन करें'</strong> पर क्लिक करके अपना सही नाम व विवरण भरें।
              </p>
            </div>
          </div>
          <button
            onClick={handleQuickFill}
            type="button"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition-all shrink-0 cursor-pointer"
          >
            🧪 केवल टेस्टिंग हेतु डेमो डेटा भरें
          </button>
        </div>
      )}

      {/* Verification Notice Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-emerald-950">
              {hasName ? `फॉर्म प्रीव्यू: ${profile.candidateName}` : 'फॉर्म प्रीव्यू एवं सत्यापन'}
            </h2>
            <p className="text-xs text-emerald-800 mt-0.5">
              कृपया नीचे दिए गए सभी विवरणों की जांच कर लें। इसके बाद <strong>"Done - सब विवरण सही है"</strong> दबाने पर आप आधिकारिक सरकारी पोर्टल पर 1-क्लिक ऑटो-फ़िल कर सकेंगे।
            </p>
          </div>
        </div>

        <button
          onClick={onProceedToPortalAssist}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-blue-600/20 text-xs flex items-center justify-center gap-2 transition-all shrink-0"
        >
          <span>Done - सब विवरण सही है (पोर्टल पर भरें)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Official Form Header Simulation */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center pb-4 border-b border-slate-200 space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
            {service.department}
          </div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900">
            {service.titleHindi}
          </h1>
          <div className="inline-flex items-center gap-2 text-xs text-blue-700 bg-blue-50 px-3 py-1 rounded-full font-bold">
            <Building2 className="w-3.5 h-3.5" />
            <span>आधिकारिक पोर्टल: {service.portalName}</span>
          </div>
        </div>

        {/* Section 1: Personal & Identity Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>1. आवेदक का व्यक्तिगत एवं पहचान विवरण (Personal & Identity Details)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">अभ्यर्थी का नाम (Candidate Name):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="अपना पूरा नाम दर्ज करें"
                  value={profile.candidateName}
                  onChange={(e) => setProfile({ ...profile, candidateName: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className={`text-xs font-bold ${profile.candidateName ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.candidateName || '(खाली - नाम दर्ज नहीं)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">नाम (हिन्दी में):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="नाम हिन्दी में"
                  value={profile.candidateNameHindi}
                  onChange={(e) => setProfile({ ...profile, candidateNameHindi: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className={`text-xs font-bold ${profile.candidateNameHindi ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.candidateNameHindi || '(खाली)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">पिता का नाम (Father's Name):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="पिता का नाम"
                  value={profile.fatherName}
                  onChange={(e) => setProfile({ ...profile, fatherName: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className={`text-xs font-bold ${profile.fatherName ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.fatherName || '(खाली)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">माता का नाम (Mother's Name):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="माता का नाम"
                  value={profile.motherName}
                  onChange={(e) => setProfile({ ...profile, motherName: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className={`text-xs font-bold ${profile.motherName ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.motherName || '(खाली)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">जन्मतिथि (Date of Birth):</span>
              {isEditing ? (
                <input
                  type="date"
                  value={profile.dob}
                  onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className={`text-xs font-bold ${profile.dob ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.dob ? `${profile.dob}` : '(दर्ज नहीं)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">लिंग (Gender):</span>
              {isEditing ? (
                <select
                  value={profile.gender}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value as any })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                >
                  <option value="Male">Male (पुरुष)</option>
                  <option value="Female">Female (महिला)</option>
                  <option value="Transgender">Transgender</option>
                </select>
              ) : (
                <div className={`text-xs font-bold ${profile.gender ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                  {profile.gender || '(दर्ज नहीं)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">आरक्षण वर्ग (Category):</span>
              {isEditing ? (
                <select
                  value={profile.category}
                  onChange={(e) => setProfile({ ...profile, category: e.target.value as any })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                >
                  <option value="General">General (सामान्य)</option>
                  <option value="OBC">OBC (अन्य पिछड़ा वर्ग)</option>
                  <option value="SC">SC (अनुसूचित जाति)</option>
                  <option value="ST">ST (अनुसूचित जनजाति)</option>
                  <option value="EWS">EWS</option>
                </select>
              ) : (
                <div className="text-xs font-bold text-blue-700">
                  {profile.category || 'General'} {profile.subCaste ? `(${profile.subCaste})` : ''}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">आधार संख्या (Aadhaar No):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="12-अंकों का आधार नंबर"
                  value={profile.aadhaarNumber}
                  onChange={(e) => setProfile({ ...profile, aadhaarNumber: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className="text-xs font-mono font-bold text-slate-900 tracking-wider">
                  {profile.aadhaarNumber ? `XXXX-XXXX-${profile.aadhaarNumber.slice(-4)}` : '(खाली / संलग्न नहीं)'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Address Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>2. संपर्क एवं पत्राचार का पता (Contact & Address Details)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">मोबाइल नंबर (Mobile):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="10 अंकों का मोबाइल नंबर"
                  value={profile.mobileNumber}
                  onChange={(e) => setProfile({ ...profile, mobileNumber: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className="text-xs font-bold text-slate-900">
                  {profile.mobileNumber ? `+91 ${profile.mobileNumber}` : '(दर्ज नहीं)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">व्हाट्सएप नंबर (WhatsApp):</span>
              {isEditing ? (
                <input
                  type="text"
                  placeholder="व्हाट्सएप नंबर"
                  value={profile.whatsappNumber}
                  onChange={(e) => setProfile({ ...profile, whatsappNumber: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className="text-xs font-bold text-emerald-700">
                  {profile.whatsappNumber || profile.mobileNumber ? `+91 ${profile.whatsappNumber || profile.mobileNumber}` : '(दर्ज नहीं)'}
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-500 font-semibold">ईमेल आईडी (Email):</span>
              {isEditing ? (
                <input
                  type="email"
                  placeholder="ईमेल पता"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                />
              ) : (
                <div className="text-xs font-bold text-slate-900">{profile.email || '(दर्ज नहीं)'}</div>
              )}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
            <span className="text-[11px] text-slate-500 font-semibold">स्थायी पता (Permanent Residence Address):</span>
            {isEditing ? (
              <textarea
                placeholder="पूरा पता, मकान नंबर, गाँव/मोहल्ला, तहसील, जिला, राज्य, पिनकोड"
                value={profile.address?.fullAddress || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    address: {
                      ...profile.address,
                      fullAddress: e.target.value,
                    },
                  })
                }
                rows={2}
                className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
              />
            ) : (
              <div className="text-xs font-semibold text-slate-800 leading-relaxed">
                {fullAddress || '(पता दर्ज नहीं किया गया है)'}
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Service-Specific Record (Income Breakdown vs Education) */}
        {((service.id || '').toLowerCase().includes('income') || 
          (service.title || '').toLowerCase().includes('income') || 
          (service.titleHindi || '').includes('आय')) ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
              <IndianRupee className="w-4 h-4 text-emerald-600" />
              <span>3. पारिवारिक वार्षिक आय एवं स्रोत विवरण (Annual Household Income Breakdown & Sources)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">कृषि से वार्षिक आय (Agriculture Income):</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="उदा. 40000 या 0"
                    value={profile.agricultureIncome || ''}
                    onChange={(e) => setProfile({ ...profile, agricultureIncome: e.target.value })}
                    className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                  />
                ) : (
                  <div className="text-xs font-bold text-emerald-800">
                    {profile.agricultureIncome ? `₹${Number(profile.agricultureIncome).toLocaleString('en-IN')}` : '₹0 (कोई कृषि आय नहीं)'}
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">व्यवसाय से वार्षिक आय (Business Income):</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="उदा. 0 या 50000"
                    value={profile.businessIncome || ''}
                    onChange={(e) => setProfile({ ...profile, businessIncome: e.target.value })}
                    className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                  />
                ) : (
                  <div className="text-xs font-bold text-slate-900">
                    {profile.businessIncome ? `₹${Number(profile.businessIncome).toLocaleString('en-IN')}` : '₹0'}
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">सरकारी/निजी सेवा (नौकरी) से आय:</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="उदा. 0"
                    value={profile.serviceIncome || ''}
                    onChange={(e) => setProfile({ ...profile, serviceIncome: e.target.value })}
                    className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                  />
                ) : (
                  <div className="text-xs font-bold text-slate-900">
                    {profile.serviceIncome ? `₹${Number(profile.serviceIncome).toLocaleString('en-IN')}` : '₹0'}
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">अन्य स्रोतों से वार्षिक आय (Other Sources):</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="उदा. 35000"
                    value={profile.otherIncome || ''}
                    onChange={(e) => setProfile({ ...profile, otherIncome: e.target.value })}
                    className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                  />
                ) : (
                  <div className="text-xs font-bold text-slate-900">
                    {profile.otherIncome ? `₹${Number(profile.otherIncome).toLocaleString('en-IN')}` : '₹0'}
                  </div>
                )}
              </div>

              <div className="p-3 bg-amber-50/70 border-2 border-amber-300 rounded-xl space-y-1">
                <span className="text-[11px] text-amber-950 font-black">कुल वार्षिक पारिवारिक आय (Total Annual Income):</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="कुल पारिवारिक आय (रुपये में)"
                    value={profile.annualIncome || ''}
                    onChange={(e) => setProfile({ ...profile, annualIncome: e.target.value })}
                    className="w-full bg-white border border-amber-500 rounded-lg p-1.5 text-xs font-black text-amber-950"
                  />
                ) : (
                  <div className="text-sm font-black text-emerald-700 font-mono">
                    {profile.annualIncome ? `₹${profile.annualIncome}` : '₹75,000 (स्व-घोषणा अनुसार)'}
                  </div>
                )}
              </div>

              <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl space-y-1">
                <span className="text-[11px] text-blue-900 font-semibold">आवेदन का उद्देश्य (Purpose):</span>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="उदा. उच्च शिक्षा, छात्रवृत्ति, राशन कार्ड"
                    value={profile.incomePurpose || ''}
                    onChange={(e) => setProfile({ ...profile, incomePurpose: e.target.value })}
                    className="w-full bg-white border border-blue-400 rounded-lg p-1.5 text-xs font-bold text-slate-900"
                  />
                ) : (
                  <div className="text-xs font-bold text-blue-900">
                    {profile.incomePurpose || 'उच्च शिक्षा एवं छात्रवृत्ति (Higher Education & Scholarship)'}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
              <GraduationCap className="w-4 h-4 text-purple-600" />
              <span>3. शैक्षणिक योग्यता एवं पात्रता रिकॉर्ड (Education & Qualification Record)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">10वीं बोर्ड एवं रोल नं:</span>
                <div className="text-xs font-bold text-slate-900">
                  {profile.education?.tenthBoard || profile.education?.tenthRollNo
                    ? `${profile.education?.tenthBoard || ''} • ${profile.education?.tenthRollNo || ''}`
                    : '(विवरण उपलब्ध नहीं)'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {profile.education?.tenthPassingYear ? `उत्तीर्ण वर्ष: ${profile.education.tenthPassingYear}` : ''}{' '}
                  {profile.education?.tenthPercentage ? `(${profile.education.tenthPercentage})` : ''}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">12वीं (इंटरमीडिएट):</span>
                <div className="text-xs font-bold text-slate-900">
                  {profile.education?.twelfthBoard || profile.education?.twelfthRollNo
                    ? `${profile.education?.twelfthBoard || ''} • ${profile.education?.twelfthRollNo || ''}`
                    : '(लागू नहीं / दर्ज नहीं)'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {profile.education?.twelfthPassingYear ? `वर्ष: ${profile.education.twelfthPassingYear}` : ''}{' '}
                  {profile.education?.twelfthPercentage ? `(${profile.education.twelfthPercentage})` : ''}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-semibold">उच्च शिक्षा / पारिवारिक आय:</span>
                <div className="text-xs font-bold text-slate-900">
                  {profile.education?.graduationDegree || '(स्नातक विवरण नहीं)'}
                </div>
                <div className="text-[11px] text-slate-500">
                  पारिवारिक वार्षिक आय: {profile.annualIncome ? `₹${profile.annualIncome}` : '(दर्ज नहीं)'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 4: Attached Photos & Documents */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <span>4. संलग्न दस्तावेज़, फोटोग्राफ एवं हस्ताक्षर (Attached Assets)</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
              <div className="w-14 h-16 bg-slate-200 rounded-md border overflow-hidden flex items-center justify-center">
                {profile.photoBase64 ? (
                  <img src={profile.photoBase64} alt="Photo" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="text-xs">
                <div className="font-bold text-slate-900">पासपोर्ट साइज फोटो</div>
                {profile.photoBase64 ? (
                  <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> संलग्न
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 italic">अपलोड नहीं की गई</div>
                )}
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
              <div className="w-24 h-12 bg-white rounded-md border border-slate-300 overflow-hidden flex items-center justify-center p-1 font-serif italic text-slate-800 text-sm font-bold">
                {profile.signatureBase64 ? (
                  <img src={profile.signatureBase64} alt="Sign" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-[10px] text-slate-400 not-italic font-normal">हस्ताक्षर नहीं</span>
                )}
              </div>
              <div className="text-xs">
                <div className="font-bold text-slate-900">उम्मीदवार के हस्ताक्षर</div>
                {profile.signatureBase64 ? (
                  <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> संलग्न
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 italic">अपलोड नहीं किए गए</div>
                )}
              </div>
            </div>

            {profile.documents && profile.documents.length > 0 && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <div>
                  <div className="font-bold">{profile.documents.length} दस्तावेज़ संलग्न</div>
                  <div className="text-[10px] text-emerald-700">
                    {profile.documents.map((d) => d.label).join(', ')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Declaration & Submission Box */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
            <strong className="text-slate-800">घोषणा (Declaration):</strong> मैं सत्यनिष्ठा से घोषणा करता/करती हूँ कि ऊपर दिए गए सभी विवरण एवं संलग्न दस्तावेज पूर्णतः सत्य एवं सही हैं। यदि कोई विवरण असत्य पाया जाता है तो मेरा आवेदन निरस्त कर दिया जाए।
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={onBackToUpload}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-all"
            >
              ← वापस दस्तावेज़ सुधारें
            </button>

            <button
              onClick={onProceedToPortalAssist}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg shadow-blue-600/25 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Done - सब विवरण सही है (पोर्टल ऑटो-फ़िलर पर आगे बढ़ें)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
