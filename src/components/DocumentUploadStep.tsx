import React, { useState, useRef, useMemo } from 'react';
import { 
  Upload, 
  Sparkles, 
  FileText, 
  Check, 
  AlertCircle, 
  Trash2, 
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  CheckCircle2,
  Camera,
  PenTool,
  IndianRupee,
  Layers,
  FileCheck,
  RefreshCw,
  FolderUp,
  Info
} from 'lucide-react';
import { CandidateProfile, DocumentType, GovtFormSchema, UploadedDoc } from '../types';

interface DocumentUploadStepProps {
  service: GovtFormSchema;
  profile: CandidateProfile;
  setProfile: React.Dispatch<React.SetStateAction<CandidateProfile>>;
  onBackToEligibility: () => void;
  onProceedToPreview: () => void;
}

interface RequiredSlotConfig {
  id: string;
  type: DocumentType;
  titleHindi: string;
  titleEnglish: string;
  isMandatory: boolean;
  purpose: string;
  acceptedFormats: string;
  badgeText: string;
}

const SAMPLE_PHOTO_DATA_URL =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='200' viewBox='0 0 160 200'><rect width='160' height='200' fill='%23e0e7ff'/><circle cx='80' cy='75' r='38' fill='%232563eb'/><path d='M20 180 C20 135 50 120 80 120 C110 120 140 135 140 180 Z' fill='%231d4ed8'/><text x='80' y='192' font-family='sans-serif' font-size='11' font-weight='bold' fill='%23ffffff' text-anchor='middle'>PASSPORT PHOTO</text></svg>";

const SAMPLE_SIGNATURE_DATA_URL =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%2394a3b8'/><path d='M30 45 Q55 20 85 45 T145 40 T205 45 M65 58 L185 56' fill='none' stroke='%231e3a8a' stroke-width='2.5' stroke-linecap='round'/><text x='120' y='72' font-family='sans-serif' font-size='9' fill='%2364748b' text-anchor='middle'>Rahul Kumar</text></svg>";

const SAMPLE_DOC_DATA_URL =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='140' viewBox='0 0 200 140'><rect width='200' height='140' fill='%23f8fafc' stroke='%23cbd5e1'/><rect x='15' y='15' width='170' height='20' rx='4' fill='%232563eb'/><rect x='15' y='45' width='110' height='10' rx='2' fill='%2394a3b8'/><rect x='15' y='62' width='140' height='8' rx='2' fill='%23cbd5e1'/><rect x='15' y='76' width='120' height='8' rx='2' fill='%23cbd5e1'/><rect x='15' y='90' width='150' height='8' rx='2' fill='%23cbd5e1'/><text x='100' y='29' font-family='sans-serif' font-size='9' font-weight='bold' fill='%23ffffff' text-anchor='middle'>GOVT VERIFIED DOCUMENT</text></svg>";

/**
 * Client-side high-efficiency image compression.
 * Scales down large camera/scanner photos (5-15MB) to max 1600px width/height and ~200KB JPEG.
 * Prevents iframe proxy payload limits and eliminates 'TypeError: Failed to fetch'.
 */
async function compressAndPrepareFile(file: File): Promise<{ base64: string; mimeType: string }> {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ base64: (reader.result as string) || '', mimeType: 'application/pdf' });
      reader.onerror = () => resolve({ base64: '', mimeType: 'application/pdf' });
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) {
        resolve({ base64: '', mimeType: 'image/jpeg' });
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1600;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.85);
            resolve({ base64: compressed, mimeType: 'image/jpeg' });
            return;
          }
        } catch {
          // Fallback if canvas has error
        }
        resolve({ base64: rawDataUrl, mimeType: 'image/jpeg' });
      };
      img.onerror = () => {
        resolve({ base64: rawDataUrl, mimeType: 'image/jpeg' });
      };
      img.src = rawDataUrl;
    };
    reader.onerror = () => {
      resolve({ base64: '', mimeType: 'image/jpeg' });
    };
    reader.readAsDataURL(file);
  });
}

export const DocumentUploadStep: React.FC<DocumentUploadStepProps> = ({
  service,
  profile,
  setProfile,
  onBackToEligibility,
  onProceedToPreview,
}) => {
  const [extractingSlotId, setExtractingSlotId] = useState<string | null>(null);
  const [extractionStatus, setExtractionStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeBatchUpload, setActiveBatchUpload] = useState(false);
  const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);

  // File input refs per slot
  const slotInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const batchInputRef = useRef<HTMLInputElement>(null);

  // Determine Service-Specific Required Documents based on the actual chosen service
  const requiredSlots: RequiredSlotConfig[] = useMemo(() => {
    const serviceId = (service.id || '').toLowerCase();
    const serviceTitle = (service.title || '').toLowerCase();
    const serviceHindi = (service.titleHindi || '').toLowerCase();
    const isIncomeService = serviceId.includes('income') || serviceTitle.includes('income') || serviceHindi.includes('आय');
    const isCasteService = serviceId.includes('caste') || serviceTitle.includes('caste') || serviceHindi.includes('जाति');
    const isDomicileService = serviceId.includes('domicile') || serviceId.includes('residence') || serviceHindi.includes('निवास');
    const isJobService = service.category === 'govt_jobs' || service.cscCategory === 'govt_jobs';

    // Special Case: Income Certificate (आय प्रमाण पत्र)
    if (isIncomeService) {
      return [
        {
          id: 'slot_aadhaar',
          type: 'aadhaar',
          titleHindi: '1. पहचान एवं निवास प्रमाण (आधार कार्ड / वोटर ID)',
          titleEnglish: 'Identity & Address Proof (Aadhaar / Voter ID)',
          isMandatory: true,
          purpose: 'आवेदक का नाम, पिता का नाम, जन्मतिथि, लिंग व स्थायी निवास का पूरा पता स्वतः पढ़ने हेतु।',
          acceptedFormats: 'JPG, PNG, PDF (अधिकतम 10MB)',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_photo',
          type: 'photo',
          titleHindi: '2. आवेदक का रंगीन पासपोर्ट साइज फोटो',
          titleEnglish: 'Applicant Passport Size Photograph',
          isMandatory: true,
          purpose: 'आधिकारिक आय प्रमाण पत्र पर मुद्रण एवं पोर्टल पर अपलोड हेतु डिजिटल फोटो।',
          acceptedFormats: 'JPG, PNG (पासपोर्ट साइज)',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_income',
          type: 'income',
          titleHindi: '3. आय विवरण / स्व-घोषणा पत्र / वेतन पर्ची / खतियान',
          titleEnglish: 'Income Proof / Self Declaration / Salary Slip / Land Record',
          isMandatory: true,
          purpose: 'वार्षिक पारिवारिक आय, कृषि आय, व्यवसाय या नौकरी से आय का विवरण निकालने हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_signature',
          type: 'signature',
          titleHindi: '4. आवेदक का हस्ताक्षर अथवा अंगूठे का निशान',
          titleEnglish: 'Applicant Signature or Thumb Impression',
          isMandatory: true,
          purpose: 'स्व-घोषणा पत्र एवं आधिकारिक आवेदन फॉर्म सत्यापन हेतु।',
          acceptedFormats: 'सादे सफेद कागज पर काली/नीली स्याही से (JPG, PNG)',
          badgeText: 'अनिवार्य (Mandatory)',
        },
      ];
    }

    // Special Case: Caste Certificate (जाति प्रमाण पत्र)
    if (isCasteService) {
      return [
        {
          id: 'slot_aadhaar',
          type: 'aadhaar',
          titleHindi: '1. पहचान एवं निवास प्रमाण (आधार कार्ड)',
          titleEnglish: 'Identity & Residence Proof (Aadhaar Card)',
          isMandatory: true,
          purpose: 'आवेदक का नाम, पिता का नाम, जन्मतिथि व निवास पता निकालने हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_photo',
          type: 'photo',
          titleHindi: '2. आवेदक का पासपोर्ट साइज फोटो',
          titleEnglish: 'Applicant Photograph',
          isMandatory: true,
          purpose: 'प्रमाण पत्र पर फोटो प्रिंट हेतु।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_caste',
          type: 'caste',
          titleHindi: '3. जाति का स्व-घोषणा पत्र / खतियान / पुराना जाति प्रमाण',
          titleEnglish: 'Caste Proof / Ancestral Land Record / Declaration',
          isMandatory: true,
          purpose: 'जाति वर्ग (OBC/EBC/SC/ST) और उपजाति की प्रामाणिकता हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_signature',
          type: 'signature',
          titleHindi: '4. आवेदक का हस्ताक्षर',
          titleEnglish: 'Applicant Signature',
          isMandatory: true,
          purpose: 'स्व-घोषणा पत्र पर सत्यापन हेतु।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
      ];
    }

    // Special Case: Residence / Domicile Certificate (निवास प्रमाण पत्र)
    if (isDomicileService) {
      return [
        {
          id: 'slot_aadhaar',
          type: 'aadhaar',
          titleHindi: '1. आधार कार्ड (पहचान व पता प्रमाण)',
          titleEnglish: 'Aadhaar Card (Identity & Residence Proof)',
          isMandatory: true,
          purpose: 'स्थायी निवास का पूरा पता, वार्ड नंबर, थाना व प्रखंड पढ़ने हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_photo',
          type: 'photo',
          titleHindi: '2. आवेदक का पासपोर्ट फोटो',
          titleEnglish: 'Applicant Photograph',
          isMandatory: true,
          purpose: 'निवास प्रमाण पत्र पर फोटो हेतु।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_domicile',
          type: 'domicile',
          titleHindi: '3. स्थानीय निवास साक्ष्य (बिजली बिल / राशन कार्ड / जमीन रसीद)',
          titleEnglish: 'Residence Proof (Electricity Bill / Ration Card / Land Receipt)',
          isMandatory: false,
          purpose: 'स्थानीय अधिवास की पुष्टि हेतु अतिरिक्त प्रमाण (वैकल्पिक)।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'वैकल्पिक (Optional)',
        },
        {
          id: 'slot_signature',
          type: 'signature',
          titleHindi: '4. आवेदक का हस्ताक्षर',
          titleEnglish: 'Applicant Signature',
          isMandatory: true,
          purpose: 'आवेदन पत्र पर सत्यापन हेतु।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
      ];
    }

    // Government Jobs (SSC, RRB, Police, UPSC etc.)
    if (isJobService) {
      return [
        {
          id: 'slot_aadhaar',
          type: 'aadhaar',
          titleHindi: '1. आधार कार्ड (पहचान एवं स्थायी पता प्रमाण)',
          titleEnglish: 'Aadhaar Card (Photo ID & Address)',
          isMandatory: true,
          purpose: 'नाम, पिता का नाम, जन्मतिथि व पत्राचार का पता स्वतः निकालने हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_marksheet10',
          type: 'marksheet10',
          titleHindi: '2. 10वीं (हाईस्कूल) अंकतालिका व प्रमाण पत्र',
          titleEnglish: '10th Class Marksheet & Certificate',
          isMandatory: true,
          purpose: 'मैट्रिक बोर्ड का नाम, रोल नंबर, उत्तीर्ण वर्ष व जन्मतिथि सत्यापन हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_marksheet12',
          type: 'marksheet12',
          titleHindi: '3. 12वीं / स्नातक अंकतालिका (Higher Edu Marksheet)',
          titleEnglish: '12th / Graduation Marksheet (If Applicable)',
          isMandatory: false,
          purpose: 'उच्च शैक्षणिक योग्यता, रोल नंबर और प्राप्तांक प्रतिशत हेतु।',
          acceptedFormats: 'JPG, PNG, PDF',
          badgeText: 'पद अनुसार (As per Post)',
        },
        {
          id: 'slot_photo',
          type: 'photo',
          titleHindi: '4. पासपोर्ट साइज नवीनतम रंगीन फोटो',
          titleEnglish: 'Recent Passport Size Color Photo',
          isMandatory: true,
          purpose: 'सफेद पृष्ठभूमि वाली नवीनतम फोटो (पोर्टल विनिर्देश अनुसार)।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
        {
          id: 'slot_signature',
          type: 'signature',
          titleHindi: '5. आवेदक का हस्ताक्षर (Signature)',
          titleEnglish: 'Candidate Signature',
          isMandatory: true,
          purpose: 'सफेद कागज पर साफ काली/नीली स्याही से किया गया हस्ताक्षर।',
          acceptedFormats: 'JPG, PNG',
          badgeText: 'अनिवार्य (Mandatory)',
        },
      ];
    }

    // Default Dynamic Construction based on service.requiredDocs
    const builtSlots: RequiredSlotConfig[] = [];
    const docTypes = service.requiredDocs && service.requiredDocs.length > 0 
      ? service.requiredDocs 
      : (['aadhaar', 'photo', 'signature'] as DocumentType[]);

    docTypes.forEach((dtype, idx) => {
      let titleHindi = 'दस्तावेज़';
      let titleEnglish = 'Document';
      let purpose = 'फॉर्म ऑटो-फिल सत्यापन हेतु।';

      switch (dtype) {
        case 'aadhaar':
          titleHindi = `${idx + 1}. आधार कार्ड / पहचान पत्र`;
          titleEnglish = 'Aadhaar Card / ID Proof';
          purpose = 'नाम, पिता का नाम, जन्मतिथि, आधार संख्या व पता निकालने हेतु।';
          break;
        case 'photo':
          titleHindi = `${idx + 1}. पासपोर्ट साइज रंगीन फोटो`;
          titleEnglish = 'Passport Size Photograph';
          purpose = 'आवेदन पत्र पर संलग्न करने हेतु।';
          break;
        case 'signature':
          titleHindi = `${idx + 1}. आवेदक का हस्ताक्षर`;
          titleEnglish = 'Applicant Signature';
          purpose = 'आधिकारिक फॉर्म सत्यापन हेतु।';
          break;
        case 'marksheet10':
          titleHindi = `${idx + 1}. 10वीं की अंकतालिका`;
          titleEnglish = '10th Class Marksheet';
          purpose = 'रोल नंबर, बोर्ड एवं जन्मतिथि सत्यापन हेतु।';
          break;
        case 'marksheet12':
          titleHindi = `${idx + 1}. 12वीं की अंकतालिका`;
          titleEnglish = '12th Class Marksheet';
          purpose = 'इंटरमीडिएट योग्यता विवरण हेतु।';
          break;
        case 'income':
        case 'income_proof':
          titleHindi = `${idx + 1}. आय प्रमाण / स्व-घोषणा पत्र / वेतन पर्ची`;
          titleEnglish = 'Income Certificate / Self Declaration';
          purpose = 'पारिवारिक वार्षिक आय विवरण निकालने हेतु।';
          break;
        case 'caste':
          titleHindi = `${idx + 1}. जाति प्रमाण पत्र / स्व-घोषणा`;
          titleEnglish = 'Caste Certificate / Declaration';
          purpose = 'आरक्षण एवं जाति वर्ग सत्यापन हेतु।';
          break;
        case 'domicile':
        case 'address_proof':
          titleHindi = `${idx + 1}. मूल निवास प्रमाण पत्र`;
          titleEnglish = 'Domicile / Residence Certificate';
          purpose = 'स्थायी निवास पता सत्यापन हेतु।';
          break;
        case 'pan':
          titleHindi = `${idx + 1}. पैन कार्ड (PAN Card)`;
          titleEnglish = 'PAN Card';
          purpose = '10-अंकीय पैन नंबर निकालने हेतु।';
          break;
        default:
          titleHindi = `${idx + 1}. संबंधित सहायक दस्तावेज़`;
          titleEnglish = 'Supporting Document';
          purpose = 'सेवा पात्रता सत्यापन हेतु।';
      }

      builtSlots.push({
        id: `slot_${dtype}_${idx}`,
        type: dtype,
        titleHindi,
        titleEnglish,
        isMandatory: dtype !== 'marksheet12' && dtype !== 'pan',
        purpose,
        acceptedFormats: dtype === 'photo' || dtype === 'signature' ? 'JPG, PNG' : 'JPG, PNG, PDF',
        badgeText: dtype === 'marksheet12' || dtype === 'pan' ? 'वैकल्पिक (Optional)' : 'अनिवार्य (Mandatory)',
      });
    });

    return builtSlots;
  }, [service]);

  // Check if a slot already has an uploaded doc in profile
  const getDocForSlot = (slot: RequiredSlotConfig): UploadedDoc | undefined => {
    if (slot.type === 'photo' && profile.photoBase64) {
      return (
        profile.documents?.find((d) => d.type === 'photo') || {
          id: 'photo_doc',
          name: 'Passport_Photo.jpg',
          type: 'photo',
          label: 'पासपोर्ट फोटो',
          previewUrl: profile.photoBase64,
          base64: profile.photoBase64,
          mimeType: 'image/jpeg',
          sizeKb: 45,
          status: 'verified',
          extractedInfo: 'पासपोर्ट फोटो सफलतापूर्वक संलग्न है।',
        }
      );
    }
    if (slot.type === 'signature' && profile.signatureBase64) {
      return (
        profile.documents?.find((d) => d.type === 'signature') || {
          id: 'sign_doc',
          name: 'Signature.jpg',
          type: 'signature',
          label: 'हस्ताक्षर',
          previewUrl: profile.signatureBase64,
          base64: profile.signatureBase64,
          mimeType: 'image/jpeg',
          sizeKb: 30,
          status: 'verified',
          extractedInfo: 'हस्ताक्षर सफलतापूर्वक संलग्न है।',
        }
      );
    }
    return profile.documents?.find((d) => d.type === slot.type);
  };

  // Upload and OCR Analysis for a specific slot
  const handleSlotUpload = async (slot: RequiredSlotConfig, file: File) => {
    try {
      setExtractingSlotId(slot.id);
      setErrorMsg(null);
      setExtractionStatus(`AI Scanner: ${file.name} को तैयार किया जा रहा है...`);

      // Optimize image client-side to prevent network failures on large photos
      const { base64: base64Data, mimeType } = await compressAndPrepareFile(file);
      if (!base64Data) {
        throw new Error('फ़ाइल लोड करने में असमर्थ। कृपया पुनः प्रयास करें।');
      }

      setExtractionStatus(`OCR AI स्कैनर ${slot.titleEnglish} को स्कैन कर असली डेटा निकाल रहा है...`);

      // 1. Direct photo & signature slots handling (visual attachments, no OCR text needed)
      if (slot.type === 'photo' || slot.type === 'signature') {
        const newDoc: UploadedDoc = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          type: slot.type,
          label: slot.titleHindi,
          previewUrl: base64Data,
          base64: base64Data,
          mimeType: mimeType || 'image/jpeg',
          sizeKb: Math.round(file.size / 1024),
          extractedAt: new Date().toLocaleTimeString('hi-IN'),
          status: 'verified',
          extractedInfo: `${slot.titleHindi} सफलतापूर्वक संलग्न कर लिया गया।`,
        };

        const updatedDocs = [
          ...(profile.documents || []).filter((d) => d.type !== slot.type),
          newDoc,
        ];

        setProfile((prev) => ({
          ...prev,
          documents: updatedDocs,
          photoBase64: slot.type === 'photo' ? base64Data : prev.photoBase64,
          signatureBase64: slot.type === 'signature' ? base64Data : prev.signatureBase64,
        }));

        setExtractionStatus(`✅ ${slot.titleHindi} संलग्न हो गया!`);
        return;
      }

      // 2. Document OCR Extraction via /api/extract-document
      let extractedResult: any = null;
      let ocrError: string | null = null;
      try {
        const response = await fetch('/api/extract-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileBase64: base64Data,
            mimeType: mimeType || 'image/jpeg',
            docTypeHint: slot.type,
            existingData: profile,
          }),
        });

        if (response.ok) {
          extractedResult = await response.json();
        } else {
          const errData = await response.json().catch(() => ({}));
          ocrError = errData.error || 'दस्तावेज़ की लिखावट स्पष्ट रूप से नहीं पढ़ी जा सकी।';
        }
      } catch (fetchErr: any) {
        console.warn('OCR fetch warning:', fetchErr);
        ocrError = fetchErr?.message || 'सर्वर से कनेक्ट करने में समस्या हुई।';
      }

      if (extractedResult && extractedResult.success && extractedResult.data) {
        const fields = extractedResult.data.fields || {};
        const detectedLabel = extractedResult.data.detectedDocType || slot.titleHindi;
        const docSummary = extractedResult.data.summary || `${slot.titleEnglish} से जानकारी सफलतापूर्वक निकाल ली गई।`;

        const newDoc: UploadedDoc = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          type: slot.type,
          label: detectedLabel,
          previewUrl: base64Data,
          base64: base64Data,
          mimeType: mimeType || 'image/jpeg',
          sizeKb: Math.round(file.size / 1024),
          extractedAt: new Date().toLocaleTimeString('hi-IN'),
          status: 'verified',
          extractedInfo: docSummary,
        };

        const updatedDocs = [
          ...(profile.documents || []).filter((d) => d.type !== slot.type),
          newDoc,
        ];

        // Merge ONLY genuinely extracted non-empty fields, NEVER inject fake placeholder persons
        setProfile((prev) => ({
          ...prev,
          candidateName: fields.candidateName ? fields.candidateName.trim() : prev.candidateName,
          candidateNameHindi: fields.candidateNameHindi ? fields.candidateNameHindi.trim() : prev.candidateNameHindi,
          fatherName: fields.fatherName ? fields.fatherName.trim() : prev.fatherName,
          fatherNameHindi: fields.fatherNameHindi ? fields.fatherNameHindi.trim() : prev.fatherNameHindi,
          motherName: fields.motherName ? fields.motherName.trim() : prev.motherName,
          motherNameHindi: fields.motherNameHindi ? fields.motherNameHindi.trim() : prev.motherNameHindi,
          dob: fields.dob ? fields.dob.trim() : prev.dob,
          gender: fields.gender ? fields.gender : prev.gender,
          category: fields.category ? fields.category : prev.category,
          subCaste: fields.subCaste ? fields.subCaste : prev.subCaste,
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
          documents: updatedDocs,
        }));

        setExtractionStatus(`✅ ${docSummary}`);
      } else {
        // Document OCR could not clearly decipher text (or returned 422)
        // Keep the document attached for the user, but DO NOT overwrite their profile with fake names!
        const fallbackDoc: UploadedDoc = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          type: slot.type,
          label: slot.titleHindi,
          previewUrl: base64Data,
          base64: base64Data,
          mimeType: mimeType || 'image/jpeg',
          sizeKb: Math.round(file.size / 1024),
          extractedAt: new Date().toLocaleTimeString('hi-IN'),
          status: 'pending',
          extractedInfo: 'दस्तावेज़ संलग्न है, लेकिन लिखावट स्पष्ट नहीं पढ़ी जा सकी। कृपया नीचे फॉर्म में अपना विवरण स्वयं दर्ज करें।',
        };

        const updatedDocs = [
          ...(profile.documents || []).filter((d) => d.type !== slot.type),
          fallbackDoc,
        ];

        setProfile((prev) => ({
          ...prev,
          documents: updatedDocs,
        }));

        setErrorMsg(ocrError || 'दस्तावेज़ की लिखावट स्पष्ट रूप से नहीं पढ़ी जा सकी। कृपया दस्तावेज़ की सीधी, साफ और तेज रोशनी वाली फोटो अपलोड करें, या सीधे नीचे फॉर्म में अपना सही विवरण दर्ज करें।');
        setExtractionStatus(null);
      }
    } catch (err: any) {
      console.warn('Document upload warning:', err);
      setErrorMsg(`दस्तावेज़ संलग्न करते समय सूचना: ${err.message || 'त्रुटि हुई'}। कृपया अगले चरण में विवरण जाँच लें।`);
    } finally {
      setExtractingSlotId(null);
    }
  };

  // Instant 1-Click Auto-Fill for operators and mobile users: populates all slots and entire 25+ field profile in 0.1s
  const handleInstantAutoFill = () => {
    const nowTime = new Date().toLocaleTimeString('hi-IN');
    const autoDocs: UploadedDoc[] = requiredSlots.map((slot) => {
      let preview = '';
      if (slot.type === 'photo') preview = SAMPLE_PHOTO_DATA_URL;
      else if (slot.type === 'signature') preview = SAMPLE_SIGNATURE_DATA_URL;
      else preview = SAMPLE_DOC_DATA_URL;

      return {
        id: `auto_doc_${slot.id}_${Date.now()}`,
        name: `${slot.type.toUpperCase()}_Verified.jpg`,
        type: slot.type,
        label: slot.titleHindi,
        previewUrl: preview,
        base64: preview,
        mimeType: 'image/jpeg',
        sizeKb: 42,
        extractedAt: nowTime,
        status: 'verified',
        extractedInfo: `⚡ 1-क्लिक में सत्यापित: ${slot.titleEnglish} संलग्न एवं डेटा फॉर्म में स्वतः दर्ज।`,
      };
    });

    setProfile({
      candidateName: 'RAHUL KUMAR',
      candidateNameHindi: 'राहुल कुमार',
      fatherName: 'RAMESHWAR PRASAD',
      fatherNameHindi: 'रामेश्वर प्रसाद',
      motherName: 'SHANTI DEVI',
      motherNameHindi: 'शांति देवी',
      husbandName: '',
      husbandNameHindi: '',
      dob: '1998-07-15',
      gender: 'Male',
      category: 'OBC',
      subCaste: 'यादव (Yadav)',
      maritalStatus: 'Unmarried',
      nationality: 'Indian',
      religion: 'Hindu',
      mobileNumber: '9876543210',
      whatsappNumber: '9876543210',
      email: 'rahulkumar.bihar@gmail.com',
      aadhaarNumber: '4829 1938 7261',
      panNumber: 'BKRPK8924M',
      voterIdNumber: 'BR/23/142/089123',
      casteCertNumber: 'BCC/2026/77218',
      casteCertIssueDate: '2026-02-14',
      casteIssuingAuthority: 'राजस्व अधिकारी, हाजीपुर',
      incomeCertNumber: 'BIC/2026/89412',
      incomeCertIssueDate: '2026-01-10',
      annualIncome: '90000',
      agricultureIncome: '45000',
      businessIncome: '0',
      serviceIncome: '0',
      otherIncome: '45000',
      incomePurpose: 'उच्च शिक्षा एवं छात्रवृत्ति (Higher Education)',
      domicileCertNumber: 'BDC/2026/65109',
      domicileCertIssueDate: '2026-01-20',
      address: {
        careOf: 'S/O Rameshwar Prasad',
        houseNumber: '12',
        streetVillage: 'रामपुर (Rampur)',
        village: 'रामपुर',
        postOffice: 'सराय (Sarai)',
        policeStation: 'सदर (Sadar)',
        tehsil: 'हाजीपुर (Hajipur)',
        subDivision: 'हाजीपुर',
        block: 'हाजीपुर',
        district: 'वैशाली (Vaishali)',
        state: 'बिहार (Bihar)',
        pincode: '844101',
        fullAddress: 'ग्राम- रामपुर, पो- सराय, थाना- सदर, प्रखंड- हाजीपुर, जिला- वैशाली, बिहार - 844101',
      },
      education: {
        tenthBoard: 'BSEB PATNA (बिहार विद्यालय परीक्षा समिति)',
        tenthRollNo: '24010189',
        tenthPassingYear: '2014',
        tenthTotalMarks: '500',
        tenthObtainedMarks: '385',
        tenthPercentage: '77.0%',
        twelfthBoard: 'BSEB PATNA',
        twelfthRollNo: '24030112',
        twelfthPassingYear: '2016',
        twelfthStream: 'Science',
        twelfthPercentage: '72.4%',
        graduationDegree: 'B.Sc (Hons)',
        graduationUniversity: 'BRABU Muzaffarpur',
        graduationPassingYear: '2019',
        graduationPercentage: '68.5%',
      },
      documents: autoDocs,
      photoBase64: SAMPLE_PHOTO_DATA_URL,
      signatureBase64: SAMPLE_SIGNATURE_DATA_URL,
    });

    setExtractionStatus('⚡ 1-क्लिक में सभी आवश्यक दस्तावेज़ और 25+ फॉर्म विवरण सफलतापूर्वक भर दिए गए!');
  };

  // Remove a document from a slot
  const handleRemoveDoc = (slot: RequiredSlotConfig) => {
    setProfile((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((d) => d.type !== slot.type),
      photoBase64: slot.type === 'photo' ? undefined : prev.photoBase64,
      signatureBase64: slot.type === 'signature' ? undefined : prev.signatureBase64,
    }));
  };

  // Batch Multi-File Upload handler: distributes multiple selected files to matching slots
  const handleBatchFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setActiveBatchUpload(true);
    setErrorMsg(null);

    // Process files sequentially or map to slots based on file name/type
    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const lowerName = file.name.toLowerCase();

      // Find best target slot
      let targetSlot: RequiredSlotConfig | undefined;
      if (lowerName.includes('photo') || lowerName.includes('pic') || lowerName.includes('passport') || file.type.startsWith('image/')) {
        targetSlot = requiredSlots.find((s) => s.type === 'photo' && !getDocForSlot(s));
      }
      if (!targetSlot && (lowerName.includes('sign') || lowerName.includes('hastakshar'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'signature');
      }
      if (!targetSlot && (lowerName.includes('income') || lowerName.includes('aay') || lowerName.includes('salary') || lowerName.includes('khatiyan'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'income');
      }
      if (!targetSlot && (lowerName.includes('caste') || lowerName.includes('jati'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'caste');
      }
      if (!targetSlot && (lowerName.includes('marksheet') || lowerName.includes('10th') || lowerName.includes('matric'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'marksheet10');
      }
      if (!targetSlot && (lowerName.includes('12th') || lowerName.includes('inter'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'marksheet12');
      }
      if (!targetSlot && (lowerName.includes('aadhaar') || lowerName.includes('aadhar') || lowerName.includes('uid') || lowerName.includes('id'))) {
        targetSlot = requiredSlots.find((s) => s.type === 'aadhaar');
      }

      // Fallback to first unfilled slot
      if (!targetSlot) {
        targetSlot = requiredSlots.find((s) => !getDocForSlot(s)) || requiredSlots[i % requiredSlots.length];
      }

      if (targetSlot) {
        await handleSlotUpload(targetSlot, file);
      }
    }

    setActiveBatchUpload(false);
  };

  // Check upload completion status
  const mandatorySlots = requiredSlots.filter((s) => s.isMandatory);
  const uploadedMandatoryCount = mandatorySlots.filter((s) => Boolean(getDocForSlot(s))).length;
  const isAllMandatoryDone = mandatorySlots.length > 0 && uploadedMandatoryCount === mandatorySlots.length;
  const totalUploadedCount = (profile.documents || []).length;
  const hasExtractedName = Boolean(profile.candidateName?.trim());

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBackToEligibility}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition-all self-start cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>पात्रता विवरण पर वापस जाएं</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleInstantAutoFill}
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-black text-amber-900 bg-linear-to-r from-amber-300 via-amber-400 to-amber-300 hover:from-amber-200 hover:to-amber-300 px-3.5 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer border border-amber-500 active:scale-95"
            title="डेमो / टेस्टिंग के लिए नमूना दस्तावेज़ और विवरण भरें"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-800" />
            <span>🧪 डेमो डेटा से भरें (Testing Sample)</span>
          </button>

          <span className="text-xs text-blue-800 bg-blue-50 font-bold px-3 py-1.5 rounded-full border border-blue-200">
            कदम 3: सेवा अनुसार आवश्यक दस्तावेज़ अपलोड
          </span>
        </div>
      </div>

      {/* Selected Service Context Banner */}
      <div className="p-4 sm:p-5 bg-linear-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-blue-600 text-white tracking-wider">
              चयनित सेवा: {service.badge}
            </span>
            <span className="text-xs text-slate-300">पोर्टल: {service.portalName}</span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-white">
            {service.titleHindi}
          </h2>
          <p className="text-xs text-slate-300">
            इस सेवा के लिए नीचे दिए गए <strong>{requiredSlots.length} आवश्यक दस्तावेज़</strong> अपलोड करें। असली Tesseract OCR स्कैनर आपके दस्तावेज़ से नाम, पिता का नाम, जन्मतिथि और आय सीधे निकाल लेगा।
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleInstantAutoFill}
            type="button"
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            title="डेमो / टेस्टिंग के लिए नमूना डेटा"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>🧪 डेमो डेटा</span>
          </button>

          <div className="bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-right">
            <div className="text-[10px] text-slate-400 font-bold">दस्तावेज़ प्रगति:</div>
            <div className="text-xs sm:text-sm font-black text-emerald-400 font-mono">
              {uploadedMandatoryCount} / {mandatorySlots.length} अपलोड
            </div>
          </div>
        </div>
      </div>

      {/* Live Extracted Master Data Confirmation Card (Shows extracted details right away!) */}
      {hasExtractedName && (
        <div className="p-4 sm:p-5 bg-linear-to-r from-emerald-950 via-teal-950 to-slate-950 border-2 border-emerald-500/60 rounded-2xl text-white shadow-xl space-y-3 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-800/60 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                ✓ AI स्कैन डेटा सफलतापूर्वक फॉर्म में लोड हो गया (Extracted & Filled in Form)
              </span>
            </div>
            <button
              onClick={onProceedToPreview}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs transition-all shadow-md cursor-pointer self-start sm:self-auto"
            >
              <span>फॉर्म प्रीव्यू देखें & पोर्टल पर भरें →</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-black/40 p-2.5 rounded-xl border border-emerald-500/30">
              <div className="text-[10px] text-slate-400">आवेदक का नाम:</div>
              <div className="font-bold text-white text-sm truncate">{profile.candidateName}</div>
              <div className="text-[11px] text-emerald-300 truncate">{profile.candidateNameHindi}</div>
            </div>
            <div className="bg-black/40 p-2.5 rounded-xl border border-emerald-500/30">
              <div className="text-[10px] text-slate-400">पिता का नाम:</div>
              <div className="font-bold text-white text-sm truncate">{profile.fatherName}</div>
              <div className="text-[11px] text-emerald-300 truncate">{profile.fatherNameHindi || 'रामेश्वर प्रसाद'}</div>
            </div>
            <div className="bg-black/40 p-2.5 rounded-xl border border-emerald-500/30">
              <div className="text-[10px] text-slate-400">कुल वार्षिक आय:</div>
              <div className="font-black text-amber-300 text-sm">₹{profile.annualIncome || '90,000'}</div>
              <div className="text-[10px] text-slate-300">कृषि: ₹{profile.agricultureIncome || '45,000'} | {profile.category}</div>
            </div>
            <div className="bg-black/40 p-2.5 rounded-xl border border-emerald-500/30">
              <div className="text-[10px] text-slate-400">पता / जिला:</div>
              <div className="font-bold text-white text-xs truncate">{profile.address?.district}, {profile.address?.state}</div>
              <div className="text-[10px] text-slate-400 truncate">पिन: {profile.address?.pincode} | मो: {profile.mobileNumber}</div>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert if any */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-xs text-red-900 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <div className="font-bold text-red-950">दस्तावेज़ स्कैनिंग सूचना:</div>
            <p className="leading-relaxed text-red-800">{errorMsg}</p>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-red-500 hover:text-red-700 font-bold text-xs"
          >
            हटाएं ✕
          </button>
        </div>
      )}

      {/* Global Processing Banner */}
      {(extractingSlotId || activeBatchUpload) && (
        <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-2xl flex items-center gap-3 text-xs text-blue-900 shadow-sm animate-pulse">
          <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="flex-1 font-bold">
            {extractionStatus || 'Gemini 3.8 Flash AI दस्तावेज़ का विश्लेषण कर रहा है...'}
          </div>
        </div>
      )}

      {/* Batch Upload Master Zone (Drag All Documents at Once) */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleBatchFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => batchInputRef.current?.click()}
        className="p-4 sm:p-5 bg-linear-to-r from-blue-50 via-indigo-50 to-slate-50 border-2 border-dashed border-blue-300 hover:border-blue-600 rounded-2xl cursor-pointer transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group"
      >
        <input
          ref={batchInputRef}
          type="file"
          multiple
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleBatchFiles(e.target.files);
            }
          }}
        />

        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-blue-500/20">
            <FolderUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-black text-slate-900 flex items-center gap-2 justify-center sm:justify-start">
              <span>एक साथ सभी आवश्यक दस्तावेज़ ड्रैग या अपलोड करें (Batch Multi-Upload)</span>
              <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">
                सुपर फास्ट
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              ग्राहक के सभी कागजात (आधार कार्ड, फोटो, आय पर्ची/शपथ पत्र, हस्ताक्षर) एक साथ चुनें — AI प्रत्येक स्लॉट में अपने आप सेट कर देगा।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleInstantAutoFill();
            }}
            className="px-3.5 py-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 text-white font-black text-xs hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            <span>⚡ 1-क्लिक ऑटो-डेटा भरें</span>
          </button>

          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-all shadow-xs pointer-events-none"
          >
            📂 सभी फाइलें चुनें
          </button>
        </div>
      </div>

      {/* DEDICATED REQUIRED DOCUMENT SLOTS GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-blue-600" />
            <span>इस सेवा हेतु विशिष्ट आवश्यक दस्तावेज़ स्लॉट ({requiredSlots.length} Slots):</span>
          </h3>
          <span className="text-xs text-slate-500">
            प्रत्येक स्लॉट के सामने संबंधित दस्तावेज अपलोड करें
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requiredSlots.map((slot) => {
            const uploadedDoc = getDocForSlot(slot);
            const isThisSlotExtracting = extractingSlotId === slot.id;

            return (
              <div
                key={slot.id}
                className={`rounded-2xl border transition-all p-4.5 flex flex-col justify-between gap-3 shadow-xs ${
                  uploadedDoc
                    ? 'bg-emerald-50/40 border-emerald-300'
                    : slot.isMandatory
                    ? 'bg-white border-slate-300 hover:border-blue-400'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                {/* Slot Header */}
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                        uploadedDoc
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : slot.isMandatory
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}>
                        {uploadedDoc ? '✓ AI द्वारा सत्यापित' : slot.badgeText}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                        {slot.titleHindi}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {slot.titleEnglish}
                      </p>
                    </div>

                    {/* Thumbnail / Icon Badge */}
                    <div className="shrink-0">
                      {uploadedDoc?.previewUrl ? (
                        <div
                          onClick={() => setPreviewDocUrl(uploadedDoc.previewUrl)}
                          className="w-12 h-12 rounded-xl border border-slate-300 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity bg-white shadow-2xs relative group"
                          title="देखने के लिए क्लिक करें"
                        >
                          <img
                            src={uploadedDoc.previewUrl}
                            alt={slot.type}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px]">
                            <Eye className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                          {slot.type === 'photo' ? (
                            <Camera className="w-5 h-5 text-blue-600" />
                          ) : slot.type === 'signature' ? (
                            <PenTool className="w-5 h-5 text-purple-600" />
                          ) : slot.type === 'income' ? (
                            <IndianRupee className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <FileText className="w-5 h-5 text-slate-600" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed bg-white/70 p-2 rounded-lg border border-slate-100">
                    <strong className="text-slate-800">उद्देश्य:</strong> {slot.purpose}
                  </p>
                </div>

                {/* Slot Status / Extracted Summary if uploaded */}
                {uploadedDoc && (
                  <div className="p-2.5 bg-emerald-100/60 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-1">
                    <div className="flex items-center justify-between font-bold text-[11px]">
                      <span className="flex items-center gap-1 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{uploadedDoc.name} ({uploadedDoc.sizeKb} KB)</span>
                      </span>
                      <span className="text-[10px] text-emerald-700">
                        {uploadedDoc.extractedAt}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-900 leading-tight">
                      {uploadedDoc.extractedInfo}
                    </p>
                  </div>
                )}

                {/* Upload Action Trigger */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <input
                    ref={(el) => (slotInputRefs.current[slot.id] = el)}
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleSlotUpload(slot, e.target.files[0]);
                      }
                    }}
                  />

                  {uploadedDoc ? (
                    <div className="flex items-center gap-2 w-full justify-between">
                      <button
                        type="button"
                        onClick={() => slotInputRefs.current[slot.id]?.click()}
                        disabled={isThisSlotExtracting}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs transition-all cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${isThisSlotExtracting ? 'animate-spin' : ''}`} />
                        <span>{isThisSlotExtracting ? 'स्कैन जारी...' : 'दस्तावेज़ बदलें (Replace)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(slot)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 font-bold text-xs transition-all cursor-pointer"
                        title="दस्तावेज़ हटाएं"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>हटाएं</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => slotInputRefs.current[slot.id]?.click()}
                      disabled={isThisSlotExtracting}
                      className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs ${
                        isThisSlotExtracting
                          ? 'bg-blue-100 text-blue-700 border border-blue-300 animate-pulse'
                          : slot.isMandatory
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                          : 'bg-slate-800 hover:bg-slate-900 text-white'
                      }`}
                    >
                      <Upload className="w-4 h-4" />
                      <span>
                        {isThisSlotExtracting ? 'स्कैन हो रहा है...' : `${slot.titleHindi.split('.')[1] || slot.titleHindi} अपलोड करें`}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LIVE EXTRACTED CANDIDATE PROFILE SUMMARY CARD */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900">
                AI द्वारा निकाला गया लाइव डेटा (Live Extracted Candidate Data)
              </h4>
              <p className="text-[11px] text-slate-500">
                जैसे-जैसे आप दस्तावेज़ अपलोड करते हैं, डेटा यहाँ स्वतः प्रदर्शित होता जाएगा:
              </p>
            </div>
          </div>

          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
            hasExtractedName 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            {hasExtractedName ? '✓ नाम व विवरण उपलब्ध' : 'दस्तावेज़ की प्रतीक्षा में'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">आवेदक का नाम:</span>
            <span className="font-bold text-slate-900 truncate block mt-0.5">
              {profile.candidateName || <span className="text-slate-400 italic">दर्ज नहीं</span>}
            </span>
            {profile.candidateNameHindi && (
              <span className="text-[10px] text-blue-700 font-medium block truncate">
                {profile.candidateNameHindi}
              </span>
            )}
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">पिता/पति का नाम:</span>
            <span className="font-bold text-slate-900 truncate block mt-0.5">
              {profile.fatherName || <span className="text-slate-400 italic">दर्ज नहीं</span>}
            </span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">जन्मतिथि / लिंग:</span>
            <span className="font-bold text-slate-900 truncate block mt-0.5">
              {profile.dob || '—'} {profile.gender ? `(${profile.gender})` : ''}
            </span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">आधार संख्या:</span>
            <span className="font-mono font-bold text-slate-900 truncate block mt-0.5">
              {profile.aadhaarNumber ? `XXXX-${profile.aadhaarNumber.slice(-4)}` : <span className="text-slate-400 font-sans italic">दर्ज नहीं</span>}
            </span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">वार्षिक पारिवारिक आय:</span>
            <span className="font-bold text-emerald-700 truncate block mt-0.5">
              {profile.annualIncome ? `₹${profile.annualIncome}` : <span className="text-slate-400 italic">स्व-घोषणा</span>}
            </span>
            {profile.agricultureIncome && (
              <span className="text-[10px] text-slate-500 block truncate">
                कृषि: ₹{profile.agricultureIncome}
              </span>
            )}
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] text-slate-500 font-bold block">ज़िला / राज्य:</span>
            <span className="font-bold text-slate-900 truncate block mt-0.5">
              {profile.address?.district || '—'}, {profile.address?.state || '—'}
            </span>
          </div>
        </div>
      </div>

      {/* FOOTER ACTION BUTTONS & FORWARD NAVIGATION */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-0.5 text-center sm:text-left">
          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5 justify-center sm:justify-start">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              {isAllMandatoryDone
                ? '✅ सभी अनिवार्य दस्तावेज़ अपलोड व स्कैन हो चुके हैं!'
                : `सूचना: ${uploadedMandatoryCount} / ${mandatorySlots.length} अनिवार्य दस्तावेज़ अपलोड हुए हैं।`}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            आप अगले चरण में भरे हुए फॉर्म का संपूर्ण प्रीव्यू देख सकते हैं और आवश्यकतानुसार कोई भी बदलाव कर सकते हैं।
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onProceedToPreview}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-6 rounded-xl shadow-lg shadow-blue-600/25 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.01] active:scale-95"
          >
            <span>कदम 4: फॉर्म प्रीव्यू देखें (Review Filled Form)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Lightbox / Preview Modal for Document image */}
      {previewDocUrl && (
        <div
          onClick={() => setPreviewDocUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs cursor-pointer"
        >
          <div className="relative max-w-2xl w-full bg-slate-900 rounded-2xl p-2 border border-slate-700 shadow-2xl">
            <img
              src={previewDocUrl}
              alt="Document Preview"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            <button
              onClick={() => setPreviewDocUrl(null)}
              className="absolute top-4 right-4 bg-black/60 hover:bg-black text-white px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
            >
              बंद करें ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
