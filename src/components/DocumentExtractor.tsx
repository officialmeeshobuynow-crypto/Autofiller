import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileCheck2, 
  Sparkles, 
  FileText, 
  Check, 
  AlertCircle, 
  Trash2, 
  ArrowRight,
  ShieldCheck,
  Eye,
  Edit3
} from 'lucide-react';
import { CandidateProfile, DocumentType, UploadedDoc } from '../types';

interface DocumentExtractorProps {
  profile: CandidateProfile;
  setProfile: React.Dispatch<React.SetStateAction<CandidateProfile>>;
  onProceedToForms: () => void;
}

export const DocumentExtractor: React.FC<DocumentExtractorProps> = ({
  profile,
  setProfile,
  onProceedToForms,
}) => {
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState<string>('');
  const [selectedDocHint, setSelectedDocHint] = useState<DocumentType>('aadhaar');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'upload' | 'profile_preview'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file reading and Gemini API OCR
  const handleFileUpload = async (file: File) => {
    try {
      setIsExtracting(true);
      setErrorMsg(null);
      setExtractionStatus(`AI Scanner: ${file.name} अपलोड हो रहा है...`);

      // Convert file to Base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;

        setExtractionStatus('Gemini 3.8 Flash AI दस्तावेज स्कैन कर रहा है (OCR Analysis)...');

        try {
          const response = await fetch('/api/extract-document', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileBase64: base64Data,
              mimeType: file.type || 'image/jpeg',
              docTypeHint: selectedDocHint,
              existingData: profile,
            }),
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(result.error || 'दस्तावेज स्कैन करने में त्रुटि हुई।');
          }

          const extracted = result.data;
          const fields = extracted.fields || {};

          // Create a new uploaded doc entry
          const newDoc: UploadedDoc = {
            id: 'doc_' + Date.now(),
            name: file.name,
            type: selectedDocHint,
            label: extracted.detectedDocType || file.name,
            previewUrl: file.type.startsWith('image/') ? base64Data : '',
            base64: base64Data,
            mimeType: file.type,
            sizeKb: Math.round(file.size / 1024),
            extractedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'verified',
            extractedInfo: extracted.summary || 'डेटा सफलतापूर्वक निकाला गया',
          };

          // Merge only genuinely extracted fields into candidate profile
          setProfile((prev) => {
            return {
              ...prev,
              candidateName: fields.candidateName ? fields.candidateName.trim() : prev.candidateName,
              candidateNameHindi: fields.candidateNameHindi ? fields.candidateNameHindi.trim() : prev.candidateNameHindi,
              fatherName: fields.fatherName ? fields.fatherName.trim() : prev.fatherName,
              fatherNameHindi: fields.fatherNameHindi ? fields.fatherNameHindi.trim() : prev.fatherNameHindi,
              motherName: fields.motherName ? fields.motherName.trim() : prev.motherName,
              motherNameHindi: fields.motherNameHindi ? fields.motherNameHindi.trim() : prev.motherNameHindi,
              dob: fields.dob ? fields.dob.trim() : prev.dob,
              gender: fields.gender || prev.gender,
              category: fields.category || prev.category,
              subCaste: fields.subCaste || prev.subCaste,
              mobileNumber: fields.mobileNumber ? fields.mobileNumber.trim() : prev.mobileNumber,
              whatsappNumber: fields.mobileNumber ? fields.mobileNumber.trim() : (prev.whatsappNumber || prev.mobileNumber),
              email: fields.email ? fields.email.trim() : prev.email,
              aadhaarNumber: fields.aadhaarNumber ? fields.aadhaarNumber.trim() : prev.aadhaarNumber,
              panNumber: fields.panNumber ? fields.panNumber.trim() : prev.panNumber,
              voterIdNumber: fields.voterIdNumber ? fields.voterIdNumber.trim() : prev.voterIdNumber,
              casteCertNumber: fields.casteCertNumber ? fields.casteCertNumber.trim() : prev.casteCertNumber,
              casteCertIssueDate: fields.casteCertIssueDate ? fields.casteCertIssueDate.trim() : prev.casteCertIssueDate,
              casteIssuingAuthority: fields.casteIssuingAuthority ? fields.casteIssuingAuthority.trim() : prev.casteIssuingAuthority,
              incomeCertNumber: fields.incomeCertNumber ? fields.incomeCertNumber.trim() : prev.incomeCertNumber,
              incomeCertIssueDate: fields.incomeCertIssueDate ? fields.incomeCertIssueDate.trim() : prev.incomeCertIssueDate,
              annualIncome: fields.annualIncome ? String(fields.annualIncome).trim() : prev.annualIncome,
              agricultureIncome: fields.agricultureIncome ? String(fields.agricultureIncome).trim() : prev.agricultureIncome,
              businessIncome: fields.businessIncome ? String(fields.businessIncome).trim() : prev.businessIncome,
              serviceIncome: fields.serviceIncome ? String(fields.serviceIncome).trim() : prev.serviceIncome,
              otherIncome: fields.otherIncome ? String(fields.otherIncome).trim() : prev.otherIncome,
              incomePurpose: fields.incomePurpose ? fields.incomePurpose.trim() : prev.incomePurpose,
              domicileCertNumber: fields.domicileCertNumber ? fields.domicileCertNumber.trim() : prev.domicileCertNumber,
              domicileCertIssueDate: fields.domicileCertIssueDate ? fields.domicileCertIssueDate.trim() : prev.domicileCertIssueDate,
              address: {
                ...prev.address,
                careOf: fields.address?.careOf ? fields.address.careOf.trim() : prev.address.careOf,
                houseNumber: fields.address?.houseNumber ? fields.address.houseNumber.trim() : prev.address.houseNumber,
                streetVillage: fields.address?.streetVillage ? fields.address.streetVillage.trim() : prev.address.streetVillage,
                village: fields.address?.village ? fields.address.village.trim() : prev.address.village,
                postOffice: fields.address?.postOffice ? fields.address.postOffice.trim() : prev.address.postOffice,
                policeStation: fields.address?.policeStation ? fields.address.policeStation.trim() : prev.address.policeStation,
                tehsil: fields.address?.tehsil ? fields.address.tehsil.trim() : prev.address.tehsil,
                district: fields.address?.district ? fields.address.district.trim() : prev.address.district,
                state: fields.address?.state ? fields.address.state.trim() : prev.address.state,
                pincode: fields.address?.pincode ? fields.address.pincode.trim() : prev.address.pincode,
                fullAddress: fields.address?.fullAddress ? fields.address.fullAddress.trim() : prev.address.fullAddress,
              },
              education: {
                ...prev.education,
                ...(fields.education || {}),
              },
              documents: [newDoc, ...prev.documents.filter((d) => d.type !== selectedDocHint)],
            };
          });

          setExtractionStatus(`✅ सफल! ${extracted.detectedDocType || 'दस्तावेज'} से डेटा निकाला गया।`);
        } catch (err: any) {
          console.error(err);
          setErrorMsg(err.message || 'AI निष्कर्षण में समस्या आई।');
        } finally {
          setIsExtracting(false);
        }
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsExtracting(false);
      setErrorMsg(err.message || 'फाइल लोड करने में त्रुटि।');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const removeDoc = (docId: string) => {
    setProfile((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== docId),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/30 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Multimodal Document OCR Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            आईडी कार्ड व प्रमाण पत्र अपलोड करें
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            आधार कार्ड, पैन कार्ड, 10वीं/12वीं अंकपत्र, जाति प्रमाण पत्र, आय प्रमाण पत्र या निवास प्रमाण पत्र की फोटो या PDF अपलोड करें। हमारा AI आपके सभी विवरण स्वतः निकाल लेगा और सरकारी फॉर्म में भर देगा।
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> आधार कार्ड / वोटर ID
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> जाति, आय, निवास प्रमाण पत्र
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 10वीं व 12वीं मार्कशीट
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Upload Area on Left, Live Extracted Summary on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Dropzone & Upload Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center justify-between">
              <span>दस्तावेज़ का प्रकार चुनें</span>
              <span className="text-[11px] font-normal text-slate-500">PDF, JPG, PNG समर्थित</span>
            </h2>

            {/* Document Hint Selector */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { id: 'aadhaar', label: 'आधार कार्ड' },
                { id: 'pan', label: 'पैन कार्ड' },
                { id: 'caste', label: 'जाति प्रमाण पत्र' },
                { id: 'income', label: 'आय प्रमाण पत्र' },
                { id: 'domicile', label: 'निवास प्रमाण पत्र' },
                { id: 'marksheet10', label: '10वीं मार्कशीट' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedDocHint(item.id as DocumentType)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-center transition-all ${
                    selectedDocHint === item.id
                      ? 'bg-blue-50 border-blue-600 text-blue-800 font-bold shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isExtracting
                  ? 'border-blue-400 bg-blue-50/50 animate-pulse'
                  : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              <div className="w-12 h-12 mx-auto rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6" />
              </div>

              <div className="text-sm font-semibold text-slate-800 mb-1">
                यहाँ फाइल ड्रैग करें या क्लिक करके अपलोड करें
              </div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                स्मार्टफोन से ली गई फोटो या ई-डिस्ट्रिक्ट से डाउनलोड की गई PDF सीधे अपलोड करें
              </p>
            </div>

            {/* Live Progress / Status Notice */}
            {isExtracting && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0"></div>
                <span className="font-medium">{extractionStatus}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Uploaded Documents List */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>स्कैन किए गए दस्तावेज़ ({profile.documents.length})</span>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5" /> सुरक्षित
              </span>
            </h3>

            {profile.documents.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                कोई दस्तावेज़ अभी अपलोड नहीं है। ऊपर से अपलोड करें या डेमो प्रोफाइल लोड करें।
              </div>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {profile.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{doc.label}</div>
                        <div className="text-[11px] text-slate-500 truncate">{doc.extractedInfo || doc.name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                        सत्यापित
                      </span>
                      <button
                        onClick={() => removeDoc(doc.id)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="हटाएं"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Extracted Candidate Bio / Profile Review */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>अभ्यर्थी मास्टर प्रोफाइल (Candidate Profile)</span>
                  {profile.candidateName && (
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 rounded-full font-bold">
                      सत्यापित (Verified)
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-500">
                  दस्तावेज़ों से स्वतः निकाला गया विवरण। आप आवश्यकतानुसार इसे बदल भी सकते हैं।
                </p>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveView('upload')}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    activeView === 'upload' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Eye className="w-3 h-3 inline mr-1" />
                  कार्ड दृश्य
                </button>
                <button
                  onClick={() => setActiveView('profile_preview')}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    activeView === 'profile_preview' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Edit3 className="w-3 h-3 inline mr-1" />
                  संपादित करें
                </button>
              </div>
            </div>

            {/* Profile Fields Breakdown */}
            <div className="space-y-4">
              {/* Section 1: Basic Identity */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>1. व्यक्तिगत विवरण (Personal Details)</span>
                  <span className="text-[11px] text-blue-600 font-normal">आधार/मैट्रिक अनुसार</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">पूरा नाम (अंग्रेजी)</label>
                    <input
                      type="text"
                      value={profile.candidateName}
                      onChange={(e) => setProfile((p) => ({ ...p, candidateName: e.target.value }))}
                      placeholder="उदा. RAHUL KUMAR VERMA"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">नाम (हिन्दी में)</label>
                    <input
                      type="text"
                      value={profile.candidateNameHindi}
                      onChange={(e) => setProfile((p) => ({ ...p, candidateNameHindi: e.target.value }))}
                      placeholder="उदा. राहुल कुमार वर्मा"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">पिता का नाम (Father's Name)</label>
                    <input
                      type="text"
                      value={profile.fatherName}
                      onChange={(e) => setProfile((p) => ({ ...p, fatherName: e.target.value }))}
                      placeholder="उदा. RAMESHWAR VERMA"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">माता का नाम (Mother's Name)</label>
                    <input
                      type="text"
                      value={profile.motherName}
                      onChange={(e) => setProfile((p) => ({ ...p, motherName: e.target.value }))}
                      placeholder="उदा. SUNITA DEVI"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">जन्म तिथि (DOB)</label>
                    <input
                      type="date"
                      value={profile.dob}
                      onChange={(e) => setProfile((p) => ({ ...p, dob: e.target.value }))}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">जाति वर्ग (Category)</label>
                    <select
                      value={profile.category}
                      onChange={(e) => setProfile((p) => ({ ...p, category: e.target.value as any }))}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-blue-600"
                    >
                      <option value="">चुनें (Select)</option>
                      <option value="General">सामान्य (General)</option>
                      <option value="OBC">अन्य पिछड़ा वर्ग (OBC)</option>
                      <option value="SC">अनुसूचित जाति (SC)</option>
                      <option value="ST">अनुसूचित जनजाति (ST)</option>
                      <option value="EWS">आर्थिक रूप से कमजोर (EWS)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: ID & Certificate Numbers */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>2. पहचान व प्रमाण पत्र क्रमांक (Certificates)</span>
                  <span className="text-[11px] text-emerald-600 font-normal">ई-डिस्ट्रिक्ट वेरीफाइड</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">आधार नंबर</label>
                    <input
                      type="text"
                      value={profile.aadhaarNumber}
                      onChange={(e) => setProfile((p) => ({ ...p, aadhaarNumber: e.target.value }))}
                      placeholder="12 अंक आधार"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">पैन कार्ड नंबर</label>
                    <input
                      type="text"
                      value={profile.panNumber}
                      onChange={(e) => setProfile((p) => ({ ...p, panNumber: e.target.value }))}
                      placeholder="ABCDE1234F"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">जाति प्रमाण पत्र क्रमांक</label>
                    <input
                      type="text"
                      value={profile.casteCertNumber}
                      onChange={(e) => setProfile((p) => ({ ...p, casteCertNumber: e.target.value }))}
                      placeholder="CC-UP-XXXX"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">निवास प्रमाण पत्र क्रमांक</label>
                    <input
                      type="text"
                      value={profile.domicileCertNumber}
                      onChange={(e) => setProfile((p) => ({ ...p, domicileCertNumber: e.target.value }))}
                      placeholder="DOM-UP-XXXX"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">आय प्रमाण पत्र क्रमांक</label>
                    <input
                      type="text"
                      value={profile.incomeCertNumber}
                      onChange={(e) => setProfile((p) => ({ ...p, incomeCertNumber: e.target.value }))}
                      placeholder="IC-UP-XXXX"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">वार्षिक आय (रुपये में)</label>
                    <input
                      type="text"
                      value={profile.annualIncome}
                      onChange={(e) => setProfile((p) => ({ ...p, annualIncome: e.target.value }))}
                      placeholder="उदा. 72000"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Permanent Address & Contact */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  3. स्थायी पता व संपर्क (Address & Contact)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block text-slate-500 font-medium mb-1">ग्राम / मोहल्ला / सड़क</label>
                    <input
                      type="text"
                      value={profile.address.streetVillage}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          address: { ...p.address, streetVillage: e.target.value },
                        }))
                      }
                      placeholder="उदा. कल्याणपुर, विकास नगर"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">पिन कोड</label>
                    <input
                      type="text"
                      value={profile.address.pincode}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          address: { ...p.address, pincode: e.target.value },
                        }))
                      }
                      placeholder="उदा. 226022"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">जनपद / जिला (District)</label>
                    <input
                      type="text"
                      value={profile.address.district}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          address: { ...p.address, district: e.target.value },
                        }))
                      }
                      placeholder="उदा. लखनऊ"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">राज्य (State)</label>
                    <input
                      type="text"
                      value={profile.address.state}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          address: { ...p.address, state: e.target.value },
                        }))
                      }
                      placeholder="उदा. Uttar Pradesh"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">मोबाइल / व्हाट्सएप नंबर</label>
                    <input
                      type="text"
                      value={profile.mobileNumber}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          mobileNumber: e.target.value,
                          whatsappNumber: e.target.value,
                        }))
                      }
                      placeholder="10 अंक मोबाइल"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Action Button: Next Step */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>सभी निकाले गए डेटा को ऑटो-फिल के लिए तैयार कर लिया गया है।</span>
                </div>

                <button
                  id="btn-proceed-to-forms"
                  onClick={onProceedToForms}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/20 text-xs transition-all"
                >
                  <span>सरकारी फॉर्म चुनें & ऑटो-फिल करें</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
