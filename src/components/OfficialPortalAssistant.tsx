import React, { useState } from 'react';
import { 
  ExternalLink, 
  Copy, 
  Check, 
  Printer, 
  Bookmark, 
  Sparkles, 
  ShieldCheck, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  FileText, 
  Download, 
  ArrowLeft,
  Info,
  CheckCircle2,
  AlertCircle,
  Save,
  HelpCircle,
  Code,
  ChevronDown,
  ChevronUp,
  MousePointerClick,
  Terminal,
  Smartphone,
  Puzzle,
  Play,
  Zap,
  CheckCheck,
  RefreshCw,
  SlidersHorizontal,
  Flame,
  Layers,
  Laptop
} from 'lucide-react';
import { CandidateProfile, GovtFormSchema } from '../types';
import { generateAutoFormExtensionZip } from '../utils/extensionGenerator';

interface OfficialPortalAssistantProps {
  service: GovtFormSchema;
  profile: CandidateProfile;
  onBackToPreview: () => void;
  onSaveToRecords?: (profile: CandidateProfile) => void;
}

export const OfficialPortalAssistant: React.FC<OfficialPortalAssistantProps> = ({
  service,
  profile,
  onBackToPreview,
  onSaveToRecords,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showBookmarkletCode, setShowBookmarkletCode] = useState(false);
  const [showSaveGuide, setShowSaveGuide] = useState(true);
  const [guideTab, setGuideTab] = useState<'drag' | 'manual' | 'console'>('console');
  const [bookmarkToast, setBookmarkToast] = useState<string | null>(null);
  const bookmarkRef = React.useRef<HTMLAnchorElement>(null);

  // Active Method Tab: 'bookmarklet' (default - fastest on PC), 'extension' (PC & Mobile Kiwi), 'console' (Direct F12)
  const [activeMethodTab, setActiveMethodTab] = useState<'bookmarklet' | 'extension' | 'console'>('bookmarklet');
  const [isDownloadingExtension, setIsDownloadingExtension] = useState(false);
  const [showSplitGuide, setShowSplitGuide] = useState(false);
  const [showIndividualCards, setShowIndividualCards] = useState(false);

  // Determine initial state: If profile state is Bihar or UP, or if service is Bihar
  const isCandidateBihar = profile.address?.state?.toLowerCase().includes('bihar') || 
                           service.state?.toLowerCase().includes('bihar') ||
                           Boolean(service.statePortalUrls?.bihar);
  
  const [selectedStateTab, setSelectedStateTab] = useState<'bihar' | 'up' | 'default'>(() => {
    if (service.statePortalUrls?.bihar) return 'bihar';
    if (service.state?.toLowerCase().includes('bihar')) return 'bihar';
    if (isCandidateBihar && service.statePortalUrls?.bihar) return 'bihar';
    if (service.statePortalUrls?.up) return 'up';
    return 'default';
  });

  // Calculate the active target URL and Portal Name based on selected state
  const activePortalInfo = (() => {
    if (selectedStateTab === 'bihar' && service.statePortalUrls?.bihar) {
      return {
        url: service.statePortalUrls.bihar.url,
        portalName: service.statePortalUrls.bihar.portalName,
        note: service.statePortalUrls.bihar.note || 'बिहार आधिकारिक सर्विस पोर्टल',
        isStateCustom: true,
      };
    }
    if (selectedStateTab === 'up' && service.statePortalUrls?.up) {
      return {
        url: service.statePortalUrls.up.url,
        portalName: service.statePortalUrls.up.portalName,
        note: service.statePortalUrls.up.note || 'उत्तर प्रदेश आधिकारिक पोर्टल',
        isStateCustom: true,
      };
    }
    return {
      url: service.portalUrl,
      portalName: service.portalName,
      note: service.badge || 'आधिकारिक सरकारी पोर्टल',
      isStateCustom: false,
    };
  })();

  // Helper to copy field to clipboard with optional haptic feedback
  const handleCopy = (key: string, value: string) => {
    if (!value) return;
    try {
      navigator.clipboard.writeText(value);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(35);
      }
    } catch {
      // fallback
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Helper for downloading 1-Click Extension Zip
  const handleDownloadExtension = async () => {
    try {
      setIsDownloadingExtension(true);
      const blob = await generateAutoFormExtensionZip(profile, service);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AutoForm-AI-Extension-${(profile.candidateName || 'Candidate').replace(/\s+/g, '_')}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBookmarkToast('📦 AutoForm AI 1-क्लिक एक्सटेंशन (.zip) डाउनलोड हो गया! अब Chrome या Kiwi Browser में लोड करें।');
      setTimeout(() => setBookmarkToast(null), 6000);
    } catch (err) {
      console.error('Failed to download extension:', err);
    } finally {
      setIsDownloadingExtension(false);
    }
  };

  // Convert DOB YYYY-MM-DD to DD/MM/YYYY
  const formatDobDDMMYYYY = (isoDate: string) => {
    if (!isoDate || !isoDate.includes('-')) return isoDate || '';
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoDate;
  };

  // Build Bookmarklet Code tailored to the current candidate's profile
  const bookmarkletProfileJson = JSON.stringify({
    candidateName: profile.candidateName || '',
    candidateNameHindi: profile.candidateNameHindi || '',
    fatherName: profile.fatherName || '',
    fatherNameHindi: profile.fatherNameHindi || '',
    motherName: profile.motherName || '',
    motherNameHindi: profile.motherNameHindi || '',
    husbandName: profile.husbandName || '',
    husbandNameHindi: profile.husbandNameHindi || '',
    wardNo: profile.wardNo || '',
    dob: profile.dob || '',
    dobSlash: formatDobDDMMYYYY(profile.dob),
    gender: profile.gender || '',
    category: profile.category || '',
    subCaste: profile.subCaste || '',
    mobileNumber: profile.mobileNumber || '',
    email: profile.email || '',
    aadhaarNumber: profile.aadhaarNumber || '',
    fullAddress: profile.address?.fullAddress || '',
    district: profile.address?.district || '',
    state: profile.address?.state || '',
    tehsil: profile.address?.tehsil || '',
    subDivision: profile.address?.subDivision || profile.address?.tehsil || '',
    block: profile.address?.block || profile.address?.tehsil || '',
    village: profile.address?.village || profile.address?.streetVillage || '',
    streetVillage: profile.address?.streetVillage || profile.address?.village || '',
    postOffice: profile.address?.postOffice || '',
    policeStation: profile.address?.policeStation || '',
    pincode: profile.address?.pincode || '',
    annualIncome: profile.annualIncome || '90000',
    agricultureIncome: profile.agricultureIncome || '0',
    businessIncome: profile.businessIncome || '0',
    serviceIncome: profile.serviceIncome || '0',
    otherIncome: profile.otherIncome || '0',
    incomePurpose: profile.incomePurpose || 'उच्च शिक्षा / छात्रवृत्ति',
    tenthBoard: profile.education?.tenthBoard || '',
    tenthRollNo: profile.education?.tenthRollNo || '',
    tenthPassingYear: profile.education?.tenthPassingYear || '',
    tenthPercentage: profile.education?.tenthPercentage || '',
    twelfthBoard: profile.education?.twelfthBoard || '',
    twelfthRollNo: profile.education?.twelfthRollNo || '',
    twelfthPassingYear: profile.education?.twelfthPassingYear || '',
    twelfthPercentage: profile.education?.twelfthPercentage || '',
  });

  // High-precision Pure JavaScript Engine for F12 Console & Bookmarklet
  const consoleScriptCode = `(function(){
    var p = ${bookmarkletProfileJson};
    var filled = 0;

    // Bihar RTPS & State Portals Direct Target IDs (Exact 1:1 Instant Match)
    var directIds = {
      'txtapplicantnameeng': p.candidateName,
      'txtapplicantnamehin': p.candidateNameHindi || p.candidateName,
      'txtapplicantfathereng': p.fatherName,
      'txtapplicantfatherhin': p.fatherNameHindi || p.fatherName,
      'txtapplicantmothereng': p.motherName,
      'txtapplicantmotherhin': p.motherNameHindi || p.motherName,
      'txtapplicanthusbandeng': p.husbandName,
      'txtapplicanthusbandhin': p.husbandNameHindi,
      'txtmobileno': p.mobileNumber,
      'txtemail': p.email,
      'txtwardno': p.wardNo,
      'txtvillage': p.streetVillage || p.village,
      'txtpostoffice': p.postOffice,
      'txtpincode': p.pincode,
      'txtincomepurpose': p.incomePurpose,
      'txtincomeservice': p.serviceIncome || '0',
      'txtincomebusiness': p.businessIncome || '0',
      'txtincomeagri': p.agricultureIncome || '0',
      'txtincomeother': p.otherIncome || '0',
      'txtannualincome': p.annualIncome || '90000',
      'txtdob': p.dobSlash || p.dob,
      'txtaadhaar': p.aadhaarNumber,
      'txtaadhar': p.aadhaarNumber
    };
    
    // Comprehensive rules covering Hindi, English, IDs, Names, ASP.NET controls, ServicePlus, and e-District
    var rules = [
      { type: 'text', keys: ['cand_name_hi', 'name_hi', 'hindi_name', 'applicant_hindi', 'applicantnamehin', 'txtapplicantnamehin', 'applicant_name_hin', 'आवेदक का नाम (हिन्दी)', 'नाम (हिन्दी)', 'हिंदी नाम', 'आवेदक / आवेदिका का नाम'], val: p.candidateNameHindi || p.candidateName },
      { type: 'text', keys: ['cand_name', 'candidate_name', 'fullname', 'fname', 'name', 'applicant', 'appl_name', 'applicantnameeng', 'txtapplicantnameeng', 'applicant_name', 'applicantname', 'candidatename', 'name of applicant'], val: p.candidateName },
      { type: 'text', keys: ['father_name_hi', 'fathernamehin', 'txtapplicantfatherhin', 'पिता का नाम', 'पिता (हिन्दी)'], val: p.fatherNameHindi || p.fatherName },
      { type: 'text', keys: ['father_name', 'fathername', 'guardian', 'father', 'fat_name', 'txtapplicantfathereng', 'txtfathername', 'father_name_eng', 'father name', "father's name", 'guardian name', 'name of father'], val: p.fatherName },
      { type: 'text', keys: ['mother_name_hi', 'mothernamehin', 'txtapplicantmotherhin', 'माता का नाम', 'माता (हिन्दी)'], val: p.motherNameHindi || p.motherName },
      { type: 'text', keys: ['mother_name', 'mothername', 'mother', 'mot_name', 'txtapplicantmothereng', 'txtmothername', 'mother_name_eng', 'mother name', "mother's name", 'name of mother'], val: p.motherName },
      { type: 'text', keys: ['husband_name_hi', 'husbandnamehin', 'txtapplicanthusbandhin', 'पति का नाम'], val: p.husbandNameHindi || p.husbandName },
      { type: 'text', keys: ['husband_name', 'husbandname', 'txtapplicanthusbandeng', 'husband name', "husband's name", 'name of husband'], val: p.husbandName },
      { type: 'dob', keys: ['dob_slash', 'dob_text', 'जन्म तिथि', 'जन्मतिथि', 'date of birth', 'txtdob', 'dob'], val: p.dobSlash, valIso: p.dob },
      { type: 'text', keys: ['mobile', 'phone', 'contact_no', 'mobileno', 'mob_no', 'txtmobileno', 'txtmobile', 'mobile_no', 'मोबाइल', 'मोबाइल नंबर', 'दूरभाष', 'mobile number', 'mobile no', 'contact number'], val: p.mobileNumber },
      { type: 'text', keys: ['email', 'email_id', 'emailaddress', 'txtemail', 'txtemailid', 'ई-मेल', 'ईमेल', 'email address', 'email id'], val: p.email },
      { type: 'text', keys: ['aadhaar', 'aadhar', 'uid', 'aadhaar_no', 'aadhar_no', 'txtaadhaar', 'txtaadhar', 'आधार', 'आधार संख्या', 'आधार नंबर', 'aadhaar number', 'aadhar card'], val: p.aadhaarNumber },
      { type: 'text', keys: ['annual_income', 'total_income', 'annualincome', 'gross_income', 'income', 'tot_income', 'txtannualincome', 'txttotalincome', 'वार्षिक आय', 'कुल वार्षिक आय', 'कुल आय', 'total annual income', 'annual income', 'total income'], val: p.annualIncome },
      { type: 'text', keys: ['agri_income', 'agriculture_income', 'krishi_income', 'income_agri', 'txtannualincomeagri', 'txtincomeagri', 'कृषि से आय', 'कृषि आय', 'agriculture income'], val: p.agricultureIncome },
      { type: 'text', keys: ['business_income', 'vyavasay_income', 'income_business', 'txtannualincomevyavsay', 'txtincomebusiness', 'व्यवसाय से आय', 'व्यवसायिक आय', 'व्यापार से आय', 'business income'], val: p.businessIncome },
      { type: 'text', keys: ['service_income', 'salary_income', 'sewa_income', 'income_service', 'txtannualincomenaukri', 'txtincomeservice', 'सरकारी सेवा से आय', 'सेवा से आय', 'नौकरी से आय', 'service income', 'salary'], val: p.serviceIncome },
      { type: 'text', keys: ['other_income', 'anya_income', 'income_other', 'txtannualincomeother', 'txtincomeother', 'अन्य स्रोतों से आय', 'अन्य आय', 'other income', 'other sources income'], val: p.otherIncome },
      { type: 'text', keys: ['purpose', 'purpose_of_application', 'income_purpose', 'uddeshya', 'apply_purpose', 'txtpurpose', 'txtincomepurpose', 'आवेदन का उद्देश्य', 'प्रयोजन', 'उद्देश्य', 'purpose of application'], val: p.incomePurpose },
      { type: 'text', keys: ['category', 'caste_category', 'social_category', 'ddlcategory', 'वर्ग', 'जाति वर्ग', 'श्रेणी', 'category'], val: p.category },
      { type: 'text', keys: ['sub_caste', 'subcaste', 'caste_name', 'jati', 'उपजाति', 'जाति', 'caste'], val: p.subCaste },
      { type: 'text', keys: ['ward', 'ward_no', 'wardno', 'txtwardno', 'वार्ड', 'वार्ड संख्या', 'वार्ड नंबर'], val: p.wardNo },
      { type: 'text', keys: ['village_name', 'mohalla', 'gram', 'txtvillage', 'ग्राम', 'मोहल्ला', 'गाँव', 'village', 'mohalla'], val: p.streetVillage || p.village },
      { type: 'text', keys: ['address', 'street', 'village', 'corr_address', 'perm_address', 'full_address', 'txtaddress', 'पता', 'स्थाई पता', 'वर्तमान पता', 'आवासीय पता', 'address', 'full address'], val: p.fullAddress },
      { type: 'text', keys: ['district', 'dist', 'zila', 'ddldistrict', 'txtdistrict', 'जिला', 'district'], val: p.district },
      { type: 'text', keys: ['subdivision', 'sub_div', 'ddlsubdivision', 'अनुमंडल', 'sub-division'], val: p.subDivision || p.tehsil },
      { type: 'text', keys: ['tehsil', 'taluk', 'block', 'anchal', 'ddlblock', 'ddltehsil', 'प्रखंड', 'तहसील', 'अंचल', 'block'], val: p.block || p.tehsil },
      { type: 'text', keys: ['post_office', 'postoffice', 'po_name', 'dakghar', 'txtpostoffice', 'डाकघर', 'पोस्ट ऑफिस', 'post office'], val: p.postOffice },
      { type: 'text', keys: ['police_station', 'policestation', 'thana', 'ddlpolicestation', 'txtpolicestation', 'थाना', 'पुलिस स्टेशन', 'police station'], val: p.policeStation },
      { type: 'text', keys: ['state', 'rajya', 'ddlstate', 'राज्य', 'state'], val: p.state },
      { type: 'text', keys: ['pincode', 'pin_code', 'postal_code', 'txtpincode', 'पिन कोड', 'पिनकोड', 'pincode', 'pin code', 'postal code'], val: p.pincode },
      { type: 'text', keys: ['roll_no_10', 'highschool_roll', 'tenth_roll', '10th roll', 'हाईस्कूल रोल', 'रोल नंबर'], val: p.tenthRollNo },
      { type: 'text', keys: ['tenth_board', 'board_10', '10th board', 'बोर्ड', 'board'], val: p.tenthBoard }
    ];

    // Helper: Traverse all documents including all iframes on government portals
    function getAllDocs() {
      var docs = [document];
      try {
        var frames = document.querySelectorAll('iframe, frame');
        for (var f = 0; f < frames.length; f++) {
          try {
            var d = frames[f].contentDocument || (frames[f].contentWindow && frames[f].contentWindow.document);
            if (d && docs.indexOf(d) === -1) docs.push(d);
          } catch(e) {}
        }
      } catch(e) {}
      return docs;
    }

    // Helper: Safely trigger input, change, blur and React/framework internal setters
    function setNativeValue(el, val) {
      if (val === undefined || val === null) return;
      var strVal = String(val).trim();
      if (!strVal) return;
      try {
        var proto = Object.getPrototypeOf(el);
        var desc = Object.getOwnPropertyDescriptor(proto, 'value');
        if (desc && desc.set) {
          desc.set.call(el, strVal);
        } else {
          el.value = strVal;
        }
      } catch (err) {
        el.value = strVal;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
      el.style.backgroundColor = '#ecfdf5';
      el.style.border = '2px solid #10b981';
      el.style.boxShadow = '0 0 8px rgba(16, 185, 129, 0.4)';
    }

    // Helper: Extract label and context strings for any form element
    function getElementContext(doc, el) {
      var ctx = [
        el.id || '',
        el.name || '',
        el.getAttribute('placeholder') || '',
        el.getAttribute('aria-label') || '',
        el.getAttribute('title') || ''
      ].join(' ').toLowerCase();

      // Check linked label
      if (el.id) {
        try {
          var lbl = doc.querySelector('label[for="' + el.id + '"]');
          if (lbl) ctx += ' ' + (lbl.textContent || '').toLowerCase();
        } catch(e) {}
      }
      // Check enclosing label
      try {
        var parentLbl = el.closest('label');
        if (parentLbl) ctx += ' ' + (parentLbl.textContent || '').toLowerCase();
      } catch(e) {}

      // Check table cell predecessor (standard in ASP.NET / gov forms)
      try {
        var td = el.closest('td');
        if (td && td.previousElementSibling) {
          ctx += ' ' + (td.previousElementSibling.textContent || '').toLowerCase();
        }
      } catch(e) {}

      // Check form group header
      try {
        var group = el.closest('.form-group, .row, tr, div');
        if (group) {
          var groupLabel = group.querySelector('label, th, .col-form-label, .control-label, span.label');
          if (groupLabel) ctx += ' ' + (groupLabel.textContent || '').toLowerCase();
        }
      } catch(e) {}

      return ctx;
    }

    var docs = getAllDocs();
    docs.forEach(function(doc) {
      // 0. Direct ID Match pass (ServicePlus / Bihar RTPS Form-XV 100% exact match)
      for (var dId in directIds) {
        if (directIds[dId]) {
          try {
            var directEl = doc.getElementById(dId);
            if (directEl) {
              setNativeValue(directEl, directIds[dId]);
              filled++;
            }
          } catch(e) {}
        }
      }

      // 1. Process Text Inputs, Textareas, Dates
      var inputs = doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="radio"]):not([type="checkbox"]), textarea');
      inputs.forEach(function(el) {
        var ctx = getElementContext(doc, el);
        for (var i = 0; i < rules.length; i++) {
          var rule = rules[i];
          if (!rule.val) continue;
          var matched = rule.keys.some(function(k) {
            return ctx.indexOf(k.toLowerCase()) !== -1;
          });
          if (matched) {
            var valToSet = rule.val;
            if (rule.type === 'dob' && el.type === 'date' && rule.valIso) {
              valToSet = rule.valIso;
            }
            setNativeValue(el, valToSet);
            filled++;
            break;
          }
        }
      });

      // 2. Process Select / Dropdown options
      var selects = doc.querySelectorAll('select');
      selects.forEach(function(sel) {
        var ctx = getElementContext(doc, sel);
        for (var i = 0; i < rules.length; i++) {
          var rule = rules[i];
          if (!rule.val) continue;
          var matched = rule.keys.some(function(k) {
            return ctx.indexOf(k.toLowerCase()) !== -1;
          });
          if (matched) {
            var target = String(rule.val).toLowerCase().trim();
            var matchedIndex = -1;
            for (var o = 0; o < sel.options.length; o++) {
              var opt = sel.options[o];
              var optText = (opt.text || '').toLowerCase().trim();
              var optVal = (opt.value || '').toLowerCase().trim();
              if (optVal && (optVal === target || optText === target || optText.indexOf(target) !== -1 || target.indexOf(optText) !== -1)) {
                matchedIndex = o;
                break;
              }
            }
            if (matchedIndex !== -1) {
              sel.selectedIndex = matchedIndex;
              sel.dispatchEvent(new Event('input', { bubbles: true }));
              sel.dispatchEvent(new Event('change', { bubbles: true }));
              sel.style.backgroundColor = '#ecfdf5';
              sel.style.border = '2px solid #10b981';
              filled++;
            }
            break;
          }
        }
      });

      // 3. Process Radio buttons (Gender, Salutation)
      var radios = doc.querySelectorAll('input[type="radio"]');
      radios.forEach(function(rdo) {
        var ctx = getElementContext(doc, rdo) + ' ' + (rdo.value || '').toLowerCase();
        var g = (p.gender || '').toLowerCase();
        var isGenderMale = g.indexOf('पुरु') !== -1 || g.indexOf('male') !== -1 || g === 'm';
        var isGenderFemale = g.indexOf('महि') !== -1 || g.indexOf('female') !== -1 || g === 'f';

        if (isGenderMale && (ctx.indexOf('male') !== -1 || ctx.indexOf('पुरुष') !== -1 || rdo.value.toLowerCase() === 'm' || rdo.id.toLowerCase().indexOf('male') !== -1)) {
          rdo.checked = true;
          rdo.dispatchEvent(new Event('change', { bubbles: true }));
          rdo.dispatchEvent(new Event('click', { bubbles: true }));
          rdo.parentElement && (rdo.parentElement.style.color = '#059669');
          filled++;
        } else if (isGenderFemale && (ctx.indexOf('female') !== -1 || ctx.indexOf('महिला') !== -1 || rdo.value.toLowerCase() === 'f' || rdo.id.toLowerCase().indexOf('female') !== -1)) {
          rdo.checked = true;
          rdo.dispatchEvent(new Event('change', { bubbles: true }));
          rdo.dispatchEvent(new Event('click', { bubbles: true }));
          rdo.parentElement && (rdo.parentElement.style.color = '#059669');
          filled++;
        }
      });
    });

    // 4. Show Elegant Floating Success Banner on the Target Government Portal
    var banner = document.createElement('div');
    banner.id = 'autoform-ai-banner';
    banner.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999999;background:linear-gradient(135deg,#065f46,#047857);color:#ffffff;padding:16px 22px;border-radius:14px;box-shadow:0 12px 28px rgba(0,0,0,0.35);font-family:system-ui,-apple-system,sans-serif;font-size:13px;display:flex;align-items:center;gap:12px;border:2px solid #34d399;';
    banner.innerHTML = '<span style="font-size:24px;">⚡</span><div><div style="font-size:15px;font-weight:bold;color:#fef08a;">AutoForm AI: ' + filled + ' फ़ील्ड्स स्वतः भर दिए गए!</div><div style="font-size:11px;opacity:0.95;margin-top:2px;">सरकारी पोर्टल के हरे रंग (Green) वाले बॉक्स जांचें और आगे बढ़ें।</div></div><button onclick="this.parentElement.remove()" style="margin-left:10px;background:rgba(255,255,255,0.2);border:none;color:#fff;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:12px;">✕</button>';
    document.body.appendChild(banner);
    setTimeout(function(){ if (banner && banner.parentElement) banner.remove(); }, 9000);
    console.log('%c⚡ AutoForm AI: ' + filled + ' fields auto-filled successfully!', 'color:#10b981;font-weight:bold;font-size:14px;');
  })();`;

  const bookmarkletCode = 'javascript:' + consoleScriptCode;

  // Safely bind bookmarklet href to avoid React javascript: URL security block
  React.useEffect(() => {
    if (bookmarkRef.current) {
      bookmarkRef.current.setAttribute('href', bookmarkletCode);
    }
  }, [bookmarkletCode]);

  // Print Data Slip
  const handlePrintSlip = () => {
    window.print();
  };

  // Save to Client records
  const handleSave = () => {
    if (onSaveToRecords) {
      onSaveToRecords(profile);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner: Real Official Portal Details */}
      <div className="bg-linear-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-800/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>कदम 5: आधिकारिक पोर्टल ऑटो-फ़िलर एवं सहायक</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {service.titleHindi}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              विभाग: <span className="font-semibold text-white">{service.department}</span> • पोर्टल:{' '}
              <span className="font-semibold text-blue-300">{activePortalInfo.portalName}</span>
            </p>

            {/* State Portal Selector Buttons if multi-state URLs available */}
            {service.statePortalUrls && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-300 font-medium">पोर्टल राज्य चयन:</span>
                {service.statePortalUrls.bihar && (
                  <button
                    type="button"
                    onClick={() => setSelectedStateTab('bihar')}
                    className={`text-xs px-3 py-1 rounded-lg font-bold border transition-all flex items-center gap-1.5 ${
                      selectedStateTab === 'bihar'
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-400/30'
                        : 'bg-white/10 text-white hover:bg-white/20 border-white/20'
                    }`}
                  >
                    <span>🚩 बिहार RTPS / CSBC</span>
                    {selectedStateTab === 'bihar' && <CheckCircle2 className="w-3 h-3 text-slate-950" />}
                  </button>
                )}
                {service.statePortalUrls.up && (
                  <button
                    type="button"
                    onClick={() => setSelectedStateTab('up')}
                    className={`text-xs px-3 py-1 rounded-lg font-bold border transition-all flex items-center gap-1.5 ${
                      selectedStateTab === 'up'
                        ? 'bg-blue-400 text-slate-950 border-blue-300 shadow-md shadow-blue-400/30'
                        : 'bg-white/10 text-white hover:bg-white/20 border-white/20'
                    }`}
                  >
                    <span>उत्तर प्रदेश e-District</span>
                    {selectedStateTab === 'up' && <CheckCircle2 className="w-3 h-3 text-slate-950" />}
                  </button>
                )}
                {service.portalUrl && (
                  <button
                    type="button"
                    onClick={() => setSelectedStateTab('default')}
                    className={`text-xs px-3 py-1 rounded-lg font-bold border transition-all flex items-center gap-1.5 ${
                      selectedStateTab === 'default'
                        ? 'bg-slate-200 text-slate-950 border-white shadow-md'
                        : 'bg-white/10 text-white hover:bg-white/20 border-white/20'
                    }`}
                  >
                    <span>मानक पोर्टल</span>
                  </button>
                )}
              </div>
            )}

            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5 pt-1">
              <span>रीडायरेक्ट URL:</span>
              <a
                href={activePortalInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 underline font-mono hover:text-amber-200 flex items-center gap-1 font-bold"
              >
                {activePortalInfo.url}
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-500">({activePortalInfo.note})</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              id="btn-open-official-portal"
              href={activePortalInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3.5 px-6 rounded-2xl shadow-lg shadow-amber-500/30 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
            >
              <span>{selectedStateTab === 'bihar' ? 'बिहार पोर्टल खोलें' : 'आधिकारिक पोर्टल खोलें'} (Open Portal)</span>
              <ExternalLink className="w-4 h-4 text-slate-950" />
            </a>

            <button
              onClick={handlePrintSlip}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold py-3 px-5 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span>ग्राहक डाटा पर्ची प्रिंट करें (Print Slip)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Honest Transparency & Security Notice Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-emerald-950 flex flex-col sm:flex-row items-start gap-4 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 text-xs">
          <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
            <span>सुरक्षित एवं 100% प्रामाणिक कार्यप्रणाली (Human-in-the-Loop Transparency):</span>
          </h3>
          <p className="text-emerald-800 leading-relaxed">
            यह टूल आपके दस्तावेज़ों (आधार, मार्कशीट, प्रमाण पत्र) से डेटा निकालता है और आधिकारिक सरकारी वेबसाइट पर 
            <strong> 1-क्लिक में ऑटो-टाइप</strong> करता है।
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-medium">
            <div className="flex items-center gap-1.5 text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span><strong>OTP सुरक्षा:</strong> OTP ग्राहक के असली मोबाइल पर आएगा और आप सीधे सरकारी पोर्टल पर दर्ज करेंगे।</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span><strong>कैप्चा सत्यापन:</strong> कोई अवैध बॉट बाईपास नहीं — आप पोर्टल का कैप्चा अपनी आँखों से देखकर टाइप करेंगे।</span>
            </div>
          </div>
        </div>
      </div>

      {/* UNIFIED 1-CLICK AUTO-POPUP SYSTEM (For Phone, Laptop, PC) */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border-2 border-indigo-500/40 shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-indigo-800/40 pb-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 text-xs font-black">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Phone, Laptop, PC तीनों के लिए 1 ही सरल सिस्टम (Zero Confusion)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              1-क्लिक मास्टर ऑटो-पॉपअप सिस्टम
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              डेटा सत्यापन के बाद <strong>1-क्लिक में मास्टर डेटा कॉपी करें</strong>, सरकारी पोर्टल खोलें, और खुले हुए पोर्टल के 
              <strong> किसी भी खाली बॉक्स पर कर्सर या उंगली ले जाते ही पॉपअप आ जाएगा</strong> — सिर्फ 1 टच में पूरा फॉर्म भर जाएगा!
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
            <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>सत्यापित डेटा तैयार</span>
            </span>
          </div>
        </div>

        {/* 3 Step Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* STEP 1: Copy Master Data */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                  1
                </span>
                <span className="font-extrabold text-xs text-amber-200 uppercase tracking-wide">
                  मास्टर डेटा कॉपी करें
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                आवेदक <strong>{profile.candidateName || 'उम्मीदवार'}</strong> का पूरा सत्यापित डेटा (25 फ़ील्ड्स) 1-टैप में कॉपी करें।
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const masterText = `आवेदक: ${profile.candidateName || ''}\nहिन्दी नाम: ${profile.candidateNameHindi || profile.candidateName || ''}\nपिता: ${profile.fatherName || ''}\nमाता: ${profile.motherName || ''}\nमोबाइल: ${profile.mobileNumber || ''}\nईमेल: ${profile.email || ''}\nपता: ${profile.address?.fullAddress || ''}\nपिनकोड: ${profile.address?.pincode || ''}\nवार्षिक आय: ₹${profile.annualIncome || '90000'}`;
                handleCopy('master_all', masterText);
                setBookmarkToast(`✓ ${profile.candidateName || 'आवेदक'} का मास्टर डेटा कॉपी हो गया! अब नीचे पोर्टल खोलें।`);
                setTimeout(() => setBookmarkToast(null), 4000);
              }}
              className={`w-full font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer ${
                copiedKey === 'master_all'
                  ? 'bg-emerald-400 text-slate-950 ring-2 ring-emerald-300'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-black'
              }`}
            >
              {copiedKey === 'master_all' ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4 text-slate-950" />}
              <span>{copiedKey === 'master_all' ? '✓ मास्टर डेटा कॉपी हो गया!' : '📋 1-क्लिक मास्टर डेटा कॉपी करें'}</span>
            </button>
          </div>

          {/* STEP 2: Open Official Portal */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-blue-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                  2
                </span>
                <span className="font-extrabold text-xs text-blue-200 uppercase tracking-wide">
                  सरकारी पोर्टल खोलें
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                सीधे सरकारी पोर्टल (<span className="text-blue-200 font-mono text-[11px]">{activePortalInfo.portalName}</span>) पर ऑनलाइन आवेदन खोलें।
              </p>
            </div>

            <a
              href={activePortalInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-white shadow-md active:scale-95 transition-all cursor-pointer text-center"
            >
              <span>🚀 सरकारी पोर्टल पर आवेदन खोलें</span>
              <ExternalLink className="w-4 h-4 text-white shrink-0" />
            </a>
          </div>

          {/* STEP 3: Auto-Popup Helper */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-purple-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                  3
                </span>
                <span className="font-extrabold text-xs text-purple-200 uppercase tracking-wide">
                  ऑटो-पॉपअप हेल्पर
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                पोर्टल के किसी भी बॉक्स पर कर्सर/उंगली जाते ही <strong>"⚡ AutoForm भरें"</strong> पॉपअप के लिए 1 बार जोड़ें:
              </p>
            </div>

            <button
              type="button"
              disabled={isDownloadingExtension}
              onClick={handleDownloadExtension}
              className="w-full font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isDownloadingExtension ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isDownloadingExtension ? 'डाउनलोड हो रहा है...' : '📦 1-क्लिक ऑटो-पॉपअप हेल्पर (.zip)'}</span>
            </button>
          </div>
        </div>

        {/* Setup Tip for PC & Mobile */}
        <div className="bg-indigo-950/80 border border-indigo-400/30 rounded-2xl p-4 text-xs text-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              <strong>पॉपअप कैसे काम करता है?</strong> सरकारी फॉर्म के किसी भी बॉक्स (नाम, पिता, मोबाइल, पता) पर कर्सर या उंगली रखते ही ठीक ऊपर <strong>"⚡ AutoForm भरें"</strong> का पॉपअप आ जाता है। उस पर 1 टच करते ही सभी 25 बॉक्स भर जाते हैं!
            </span>
          </div>
          <span className="text-[11px] bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-400/30 shrink-0 font-bold">
            Kiwi, Chrome & Brave
          </span>
        </div>
      </div>

      {/* 3-TAB METHOD SELECTOR (ZERO CONFUSION - ONLY 3 PROVEN OPTIONS) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-100 p-2 rounded-2xl border border-slate-300 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveMethodTab('bookmarklet')}
            className={`flex-1 w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeMethodTab === 'bookmarklet'
                ? 'bg-purple-700 text-white shadow-lg shadow-purple-700/30 ring-2 ring-purple-400'
                : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
            }`}
          >
            <Bookmark className="w-4 h-4 fill-current" />
            <span>विकल्प 1: 1-Click बुकमार्कलेट</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
              activeMethodTab === 'bookmarklet' ? 'bg-purple-900 text-purple-200' : 'bg-slate-200 text-slate-700'
            }`}>
              PC/लैपटॉप
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMethodTab('extension')}
            className={`flex-1 w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeMethodTab === 'extension'
                ? 'bg-indigo-700 text-white shadow-lg shadow-indigo-700/30 ring-2 ring-indigo-400'
                : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
            }`}
          >
            <Puzzle className="w-4 h-4" />
            <span>विकल्प 2: 1-Click एक्सटेंशन (.zip)</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
              activeMethodTab === 'extension' ? 'bg-indigo-900 text-indigo-200' : 'bg-slate-200 text-slate-700'
            }`}>
              मोबाइल & PC
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMethodTab('console')}
            className={`flex-1 w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeMethodTab === 'console'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30 ring-2 ring-amber-300'
                : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>विकल्प 3: F12 कंसोल कोड</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
              activeMethodTab === 'console' ? 'bg-amber-600 text-amber-950 font-black' : 'bg-slate-200 text-slate-700'
            }`}>
              डायरेक्ट रन
            </span>
          </button>
        </div>
      </div>

      {/* OPTION 1: BOOKMARKLET (FASTEST & MOST RELIABLE ON PC/LAPTOP) */}
      {activeMethodTab === 'bookmarklet' && (
        <div className="bg-white border-2 border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
                <Bookmark className="w-6 h-6 fill-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    विकल्प 1: 1-क्लिक बुकमार्कलेट (Bookmarklet)
                  </h2>
                  <span className="text-xs bg-purple-100 text-purple-800 px-3 py-0.5 rounded-full font-extrabold border border-purple-200">
                    ⭐ कंप्यूटर/लैपटॉप के लिए नंबर-1 सबसे तेज तरीका
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  बिना किसी ऐप या एक्सटेंशन के — सरकारी पोर्टल पर ऊपर बुकमार्क पर सिर्फ 1 क्लिक करें और पूरे 25 बॉक्स 1 सेकंड में भर जाएंगे!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCopy('bookmarklet_code_direct', bookmarkletCode);
                  setBookmarkToast('⚡ बुकमार्क कोड कॉपी हो गया! आप इसे Chrome बुकमार्क में सीधे पेस्ट भी कर सकते हैं।');
                  setTimeout(() => setBookmarkToast(null), 5000);
                }}
                className="text-xs px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedKey === 'bookmarklet_code_direct' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'bookmarklet_code_direct' ? 'कोड कॉपी हो गया!' : 'बुकमार्क कोड कॉपी करें'}</span>
              </button>
            </div>
          </div>

          {/* Draggable Button Spotlight */}
          <div className="bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 sm:p-7 border-2 border-purple-400/50 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-[11px] bg-purple-500/30 text-purple-200 px-3 py-1 rounded-full font-bold border border-purple-400/30 inline-block">
                जादुई 1-क्लिक बटन (माउस से खींचें)
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">
                इस बटन को खींचकर अपने Chrome बुकमार्क बार में छोड़ें:
              </h3>
              <p className="text-xs text-purple-200/90 leading-relaxed max-w-xl">
                इस जादुई बटन पर माउस से क्लिक करके दबाए रखें, और सीधे अपने ब्राउज़र की सबसे ऊपर वाली <strong>बुकमार्क पट्टी (Bookmarks Bar)</strong> में छोड़ दें।
              </p>
            </div>

            {/* THE DRAGGABLE BUTTON */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <a
                ref={bookmarkRef}
                draggable
                onDragStart={(e) => {
                  try {
                    e.dataTransfer.setData('text/uri-list', bookmarkletCode);
                    e.dataTransfer.setData('text/plain', bookmarkletCode);
                  } catch {}
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handleCopy('bookmarklet_main_btn', bookmarkletCode);
                  setBookmarkToast('⚡ बुकमार्क कोड कॉपी हो गया! अब Bookmarks Bar में Right Click > Add Page करके URL में पेस्ट करें।');
                  setTimeout(() => setBookmarkToast(null), 5000);
                }}
                className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-sm sm:text-base px-6 py-4 rounded-2xl shadow-2xl shadow-amber-400/30 flex items-center gap-3 border-2 border-amber-200 transform transition-transform hover:scale-105 active:scale-95 cursor-grab active:cursor-grabbing select-none"
              >
                <Zap className="w-5 h-5 text-purple-900 fill-purple-900" />
                <span>⚡ RTPS 1-Click AutoForm</span>
              </a>
              <span className="text-[11px] text-amber-200/80 font-medium">
                ↖ इसे माउस से पकड़कर ऊपर बुकमार्क बार में छोड़ें
              </span>
            </div>
          </div>

          {/* 3 Step Visual Guide + Manual Add Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-purple-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                  1
                </span>
                <span className="font-extrabold text-xs text-purple-950 uppercase tracking-wide">
                  बुकमार्क बार चालू करें
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                कीबोर्ड पर एक साथ दबाएं: <kbd className="bg-slate-200 px-1.5 py-0.5 rounded font-mono font-bold text-slate-800">Ctrl + Shift + B</kbd>। इससे Chrome में ऊपर खाली बुकमार्क पट्टी दिखने लगेगी।
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-purple-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                  2
                </span>
                <span className="font-extrabold text-xs text-purple-950 uppercase tracking-wide">
                  बटन खींचें या राइट-क्लिक करें
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                ऊपर वाले पीले बटन को माउस से खींचकर ऊपर बुकमार्क बार में छोड़ें। <em>(यदि Chrome ड्रैग ब्लॉक करे, तो नीचे दिया गया राइट-क्लिक तरीका अपनाएं)</em>।
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                  3
                </span>
                <span className="font-extrabold text-xs text-emerald-950 uppercase tracking-wide">
                  सरकारी पोर्टल पर 1-क्लिक करें!
                </span>
              </div>
              <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                अब सरकारी पोर्टल (RTPS Form-XV) खोलें और ऊपर बुकमार्क पट्टी में बने बटन पर <strong>सिर्फ 1 क्लिक</strong> करें। 1 सेकंड में सारे 25 बॉक्स भर जाएंगे!
              </p>
            </div>
          </div>

          {/* Guaranteed Manual 2-Click Method if Drag-and-Drop is Blocked */}
          <div className="bg-purple-50/70 border-2 border-purple-300 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-purple-950 font-black text-sm">
              <Info className="w-5 h-5 text-purple-700 shrink-0" />
              <span>💡 अगर Drag & Drop करने पर ऊपर बटन नहीं बन रहा (Google Chrome Security Fix):</span>
            </div>
            <p className="text-xs text-purple-900 leading-relaxed font-medium">
              सुरक्षा कारणों से Chrome कभी-कभी किसी वेब पेज के अंदर से ड्रैग करके बुकमार्क पट्टी में छोड़ने की अनुमति नहीं देता। इसका <strong>100% गारंटीड तरीका</strong> यह है:
            </p>
            <ol className="text-xs text-slate-800 space-y-1.5 list-decimal list-inside bg-white p-3.5 rounded-xl border border-purple-200">
              <li>
                ऊपर दिए गए <strong>"बुकमार्क कोड कॉपी करें"</strong> बटन पर क्लिक करें (कोड कॉपी हो जाएगा)।
              </li>
              <li>
                Chrome में ऊपर खाली बुकमार्क बार पर <strong>माउस का दायां बटन (Right-Click)</strong> दबाएं।
              </li>
              <li>
                मेनू में <strong>"Add page..." (या "पेज जोड़ें...")</strong> पर क्लिक करें।
              </li>
              <li>
                <strong>Name</strong> में लिखें: <code className="bg-purple-100 text-purple-900 px-1.5 py-0.5 rounded font-bold font-mono">AutoForm</code>
              </li>
              <li>
                <strong>URL</strong> वाले बॉक्स में <kbd className="bg-slate-100 px-1 rounded font-bold">Ctrl + V</kbd> दबाकर कोड पेस्ट कर दें और <strong>Save</strong> दबाएं।
              </li>
            </ol>
            <div className="text-[11px] text-emerald-800 font-bold flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>अब ऊपर बुकमार्क बार में <strong>AutoForm</strong> का बटन पक्का आ जाएगा, जिसपर क्लिक करते ही फॉर्म भर जाएगा!</span>
            </div>
          </div>
        </div>
      )}

      {/* OPTION 2: CHROME & KIWI EXTENSION (WORKS ON MOBILE KIWI & PC CHROME) */}
      {activeMethodTab === 'extension' && (
        <div className="bg-white border-2 border-indigo-500/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/30">
                <Puzzle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    विकल्प 2: 1-क्लिक AutoForm एक्सटेंशन (.zip)
                  </h2>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-3 py-0.5 rounded-full font-extrabold border border-indigo-200">
                    📱 मोबाइल (Kiwi Browser) एवं 💻 PC (Chrome) दोनों के लिए
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  सरकारी पोर्टल खोलते ही स्क्रीन पर तैरता हुआ <strong>"⚡ 1-क्लिक AutoForm भरें"</strong> बटन आ जाता है — 1 टच में पूरा फॉर्म भरें!
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isDownloadingExtension}
              onClick={handleDownloadExtension}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 py-3.5 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isDownloadingExtension ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isDownloadingExtension ? 'एक्सटेंशन बन रहा है...' : '📦 1-Click एक्सटेंशन (.zip) डाउनलोड करें'}</span>
            </button>
          </div>

          {/* 2 Step Columns for Setup: Mobile Kiwi vs PC Chrome */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Mobile Kiwi Setup */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50/70 border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-emerald-950">
                    📱 Android मोबाइल पर इस्तेमाल (Kiwi Browser)
                  </h3>
                  <span className="text-[11px] text-emerald-800 font-medium">मोबाइल स्क्रीन पर 1-टैप फ्लोटिंग बटन</span>
                </div>
              </div>

              <ol className="text-xs text-slate-700 space-y-2.5 list-decimal list-inside leading-relaxed bg-white/80 p-4 rounded-2xl border border-emerald-200">
                <li>
                  Play Store से मुफ़्त <strong>Kiwi Browser</strong> खोलें (यह क्रोम जैसा ही ब्राउज़र है जो मोबाइल में एक्सटेंशन चलाता है)।
                </li>
                <li>
                  ऊपर दिए गए बैंगनी बटन <strong>"📦 1-Click एक्सटेंशन डाउनलोड करें"</strong> पर दबाएं।
                </li>
                <li>
                  Kiwi Browser में ऊपर 3 डॉट्स (⋮) &gt; <strong>Extensions</strong> पर जाएं और ऊपर <strong>Developer mode</strong> चालू (ON) करें।
                </li>
                <li>
                  <strong>"+ (from .zip/.crx)"</strong> पर टैप करके डाउनलोड की गई `.zip` फाइल चुन लें।
                </li>
                <li className="text-emerald-900 font-extrabold bg-emerald-100 p-2 rounded-lg list-none border border-emerald-300 mt-2">
                  ⚡ अब जब भी सरकारी पोर्टल (serviceonline.bihar.gov.in) खोलेंगे, स्क्रीन के नीचे तैरता हुआ <strong>"⚡ 1-क्लिक AutoForm भरें"</strong> बटन दिखेगा। 1 बार टच करते ही सारा फॉर्म भर जाएगा!
                </li>
              </ol>
            </div>

            {/* PC Chrome Setup */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/70 border-2 border-blue-300 rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-blue-950">
                    💻 कंप्यूटर / लैपटॉप पर इस्तेमाल (Chrome, Edge, Brave)
                  </h3>
                  <span className="text-[11px] text-blue-800 font-medium">ब्राउज़र में हमेशा के लिए ऑटो-फिल</span>
                </div>
              </div>

              <ol className="text-xs text-slate-700 space-y-2.5 list-decimal list-inside leading-relaxed bg-white/80 p-4 rounded-2xl border border-blue-200">
                <li>
                  ऊपर दिए गए बटन से <strong>एक्सटेंशन (.zip) डाउनलोड</strong> करें और फाइल पर राइट-क्लिक करके <strong>Extract All (अनज़िप)</strong> करें।
                </li>
                <li>
                  Chrome में नया टैब खोलकर लिखें: <code className="bg-blue-100 text-blue-900 px-1.5 py-0.5 rounded font-mono font-bold">chrome://extensions</code>
                </li>
                <li>
                  ऊपर दाईं तरफ <strong>"Developer mode"</strong> का स्विच ऑन (ON) करें।
                </li>
                <li>
                  ऊपर बाईं तरफ <strong>"Load unpacked"</strong> बटन दबाएं और अनज़िप किया हुआ फोल्डर चुन लें।
                </li>
                <li className="text-blue-950 font-extrabold bg-blue-100 p-2 rounded-lg list-none border border-blue-300 mt-2">
                  ⚡ सरकारी पोर्टल पर जाते ही स्क्रीन पर फ्लोटिंग बटन और किसी भी बॉक्स पर कर्सर रखते ही <strong>"⚡ AutoForm भरें"</strong> का पॉपअप आ जाएगा!
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* OPTION 3: F12 CONSOLE (DIRECT RUN - WITH PROVEN SCREENSHOT ALERT FIX) */}
      {activeMethodTab === 'console' && (
        <div className="bg-white border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md shadow-amber-500/30">
                <Terminal className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    विकल्प 3: F12 कंसोल कोड (डायरेक्ट रन — 0% इंस्टॉलेशन)
                  </h2>
                  <span className="text-xs bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full font-black border border-amber-300">
                    बिना कुछ डाउनलोड किए सीधे चलाएं
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  सरकारी पोर्टल पर F12 दबाकर Console में कोड पेस्ट करें और Enter दबाएं। तुरंत 1 सेकंड में सारा फॉर्म भर जाएगा!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                handleCopy('console_code_btn_active', consoleScriptCode);
                setBookmarkToast('⚡ F12 Console कोड कॉपी हो गया! अब सरकारी पोर्टल पर जाकर F12 > Console में Ctrl+V दबाकर Enter करें।');
                setTimeout(() => setBookmarkToast(null), 6000);
              }}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-6 py-3.5 rounded-2xl shadow-lg shadow-amber-400/30 text-xs sm:text-sm flex items-center justify-center gap-2 border border-amber-500/50 transition-all shrink-0 cursor-pointer"
            >
              {copiedKey === 'console_code_btn_active' ? <Check className="w-4 h-4 text-emerald-950" /> : <Terminal className="w-4 h-4 text-slate-950" />}
              <span>{copiedKey === 'console_code_btn_active' ? '✓ कोड कॉपी हो गया!' : '📋 1-क्लिक F12 कंसोल कोड कॉपी करें'}</span>
            </button>
          </div>

          {/* CRITICAL SOLUTION FOR CHROME WARNING IN USER'S SCREENSHOT */}
          <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 text-white rounded-3xl p-6 border-2 border-amber-400/60 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 font-black text-base">
                ⚠️
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-amber-300">
                  Chrome सुरक्षा चेतावनी का 100% समाधान (जो आपके स्क्रीनशॉट में आई थी):
                </h3>
                <p className="text-xs text-slate-300">
                  जब आप पहली बार सरकारी वेबसाइट पर F12 दबाकर Console में पेस्ट करते हैं, तो Chrome सिक्योरिटी के लिए पेस्ट ब्लॉक कर देता है।
                </p>
              </div>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-400/30 space-y-2 text-xs">
              <div className="text-amber-200 font-bold">Chrome ने 'allow pasting' लिखने पर यह एरर दिखाया था:</div>
              <code className="text-red-300 font-mono text-[11px] block bg-black/60 p-2.5 rounded-lg border border-red-500/30 overflow-x-auto">
                Uncaught SyntaxError: Unexpected identifier 'pasting'
              </code>
              <div className="text-emerald-300 font-extrabold text-xs pt-1 flex items-start gap-2">
                <span className="shrink-0 text-base">👉</span>
                <span><strong>यह बिल्कुल सामान्य है!</strong> Chrome में यह एरर आने का मतलब है कि पेस्ट सुरक्षा <strong>100% अनलॉक हो चुकी है</strong>। अब आपको बिना घबराए सीधे उसी लाइन पर <strong>Ctrl + V</strong> दबाना है और <strong>Enter</strong> दबा देना है — पूरा फॉर्म तुरंत 1 सेकंड में भर जाएगा!</span>
              </div>
            </div>
          </div>

          {/* 4 Clear Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center">1</span>
                <span className="font-extrabold text-xs text-slate-900">कोड कॉपी करें</span>
              </div>
              <p className="text-xs text-slate-600">
                ऊपर पीले बटन <strong>"1-क्लिक F12 कंसोल कोड कॉपी करें"</strong> पर क्लिक करें।
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-blue-500 text-white font-black text-xs flex items-center justify-center">2</span>
                <span className="font-extrabold text-xs text-slate-900">पोर्टल पर F12 दबाएं</span>
              </div>
              <p className="text-xs text-slate-600">
                सरकारी वेबसाइट पर जाकर कीबोर्ड पर <strong>F12</strong> दबाएं और ऊपर <strong>Console</strong> टैब चुनें।
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-purple-500 text-white font-black text-xs flex items-center justify-center">3</span>
                <span className="font-extrabold text-xs text-slate-900">allow pasting लिखें</span>
              </div>
              <p className="text-xs text-slate-600">
                यदि पहली बार है, तो कंसोल में <code className="bg-slate-200 px-1 rounded font-bold font-mono">allow pasting</code> लिखकर Enter दबाएं।
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center">4</span>
                <span className="font-extrabold text-xs text-emerald-950">पेस्ट (Ctrl+V) करें</span>
              </div>
              <p className="text-xs text-emerald-900 font-medium">
                अब <kbd className="bg-emerald-100 px-1 rounded font-bold font-mono">Ctrl + V</kbd> दबाएं और <strong>Enter</strong> दबा दें — पूरा फॉर्म 1 सेकंड में भर जाएगा!
              </p>
            </div>
          </div>
        </div>
      )}

      {bookmarkToast && (
        <div className="p-3 bg-slate-900 border border-emerald-500 text-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in shadow-lg">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{bookmarkToast}</span>
        </div>
      )}

      {/* Method 2: Super-Fast Quick-Copy Board */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <Copy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                तरीका 2: 1-क्लिक क्विक कॉपी बोर्ड (Manual Quick-Copy)
              </h2>
              <p className="text-xs text-slate-500">
                यदि किसी फॉर्म में कोई विशिष्ट फ़ील्ड स्वतः न भरे, तो यहाँ से 1 क्लिक में कॉपी करके सीधे सरकारी साइट पर पेस्ट करें।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSaveToRecords && (
              <button
                onClick={handleSave}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl border transition-all flex items-center gap-1.5 ${
                  isSaved
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                }`}
              >
                {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>{isSaved ? 'रिकॉर्ड सुरक्षित हो गया!' : 'ग्राहक प्रोफाइल सेव करें'}</span>
              </button>
            )}

            <button
              onClick={() => {
                const fullText = `उम्मीदवार का नाम: ${profile.candidateName || ''}
पिता का नाम: ${profile.fatherName || ''}
माता का नाम: ${profile.motherName || ''}
जन्मतिथि: ${profile.dob || ''} (${formatDobDDMMYYYY(profile.dob)})
लिंग: ${profile.gender || ''}
वर्ग (Category): ${profile.category || ''}
मोबाइल: ${profile.mobileNumber || ''}
ईमेल: ${profile.email || ''}
आधार नंबर: ${profile.aadhaarNumber || ''}
पता: ${profile.address?.fullAddress || ''}
पिनकोड: ${profile.address?.pincode || ''}
10वीं रोल नं: ${profile.education?.tenthRollNo || ''} (बोर्ड: ${profile.education?.tenthBoard || ''}, प्रतिशत: ${profile.education?.tenthPercentage || ''})
12वीं रोल नं: ${profile.education?.twelfthRollNo || ''}`;
                handleCopy('all_data', fullText);
              }}
              className="text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition-all flex items-center gap-1.5"
            >
              {copiedKey === 'all_data' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'all_data' ? 'पूरा डेटा कॉपी हो गया!' : 'पूरा विवरण एक साथ कॉपी करें'}</span>
            </button>
          </div>
        </div>

        {/* Groups of Candidate Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Group A: Personal Identity */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>व्यक्तिगत पहचान विवरण</span>
            </h4>

            <div className="space-y-2 text-xs">
              <CopyFieldRow
                label="उम्मीदवार का नाम (English)"
                value={profile.candidateName}
                fieldKey="cand_name"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="नाम (हिन्दी में)"
                value={profile.candidateNameHindi}
                fieldKey="cand_name_hi"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="पिता का नाम (Father's Name)"
                value={profile.fatherName}
                fieldKey="father_name"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="माता का नाम (Mother's Name)"
                value={profile.motherName}
                fieldKey="mother_name"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="जन्मतिथि (YYYY-MM-DD)"
                value={profile.dob}
                fieldKey="dob_iso"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="जन्मतिथि (DD/MM/YYYY)"
                value={formatDobDDMMYYYY(profile.dob)}
                fieldKey="dob_slash"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="लिंग (Gender)"
                value={profile.gender}
                fieldKey="gender"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="आरक्षण श्रेणी (Category)"
                value={profile.category}
                fieldKey="category"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
            </div>
          </div>

          {/* Group B: Contact & Identity Numbers */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>संपर्क, आधार एवं पता विवरण</span>
            </h4>

            <div className="space-y-2 text-xs">
              <CopyFieldRow
                label="मोबाइल नंबर"
                value={profile.mobileNumber}
                fieldKey="mobile"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="व्हाट्सएप नंबर"
                value={profile.whatsappNumber || profile.mobileNumber}
                fieldKey="whatsapp"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="ईमेल पता (Email)"
                value={profile.email}
                fieldKey="email"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="12-अंकों का आधार नंबर"
                value={profile.aadhaarNumber}
                fieldKey="aadhaar"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="पिनकोड (Pincode)"
                value={profile.address?.pincode}
                fieldKey="pincode"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="जनपद / जिला (District)"
                value={profile.address?.district}
                fieldKey="district"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="राज्य (State)"
                value={profile.address?.state}
                fieldKey="state"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="पूरा स्थायी पता"
                value={profile.address?.fullAddress}
                fieldKey="address"
                copiedKey={copiedKey}
                onCopy={handleCopy}
                isTextarea
              />
            </div>
          </div>

          {/* Group C: Education & Document Assets */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              <span>शैक्षणिक योग्यता एवं दस्तावेज़</span>
            </h4>

            <div className="space-y-2 text-xs">
              <CopyFieldRow
                label="10वीं बोर्ड"
                value={profile.education?.tenthBoard}
                fieldKey="tenth_board"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="10वीं अनुक्रमांक (Roll No)"
                value={profile.education?.tenthRollNo}
                fieldKey="tenth_roll"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="10वीं उत्तीर्ण वर्ष"
                value={profile.education?.tenthPassingYear}
                fieldKey="tenth_year"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="10वीं प्रतिशत"
                value={profile.education?.tenthPercentage}
                fieldKey="tenth_pct"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="12वीं बोर्ड"
                value={profile.education?.twelfthBoard}
                fieldKey="twelfth_board"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CopyFieldRow
                label="12वीं अनुक्रमांक (Roll No)"
                value={profile.education?.twelfthRollNo}
                fieldKey="twelfth_roll"
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />

              {/* Photo & Signature Preview / Download */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="font-semibold text-slate-700 text-[11px]">फोटो व हस्ताक्षर:</div>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                    {profile.photoBase64 ? (
                      <img src={profile.photoBase64} alt="Photo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-slate-400">फोटो नहीं</span>
                    )}
                  </div>
                  <div className="w-24 h-12 bg-white border border-slate-300 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                    {profile.signatureBase64 ? (
                      <img src={profile.signatureBase64} alt="Sign" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[10px] text-slate-400">हस्ताक्षर नहीं</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    सरकारी पोर्टल पर अपलोड हेतु तैयार
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Group D: Income Details & Certificate Information (Shown for Income Services or when income is present) */}
          {(profile.annualIncome || (service.id || '').toLowerCase().includes('income') || (service.title || '').toLowerCase().includes('income') || (service.titleHindi || '').includes('आय')) && (
            <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-3 md:col-span-2 lg:col-span-3">
              <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5 border-b border-emerald-200 pb-2">
                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                <span>पारिवारिक वार्षिक आय एवं प्रमाण पत्र विवरण (1-क्लिक कॉपी)</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <CopyFieldRow
                  label="कुल वार्षिक आय (Total Income)"
                  value={profile.annualIncome}
                  fieldKey="income_total"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="कृषि से वार्षिक आय"
                  value={profile.agricultureIncome || '0'}
                  fieldKey="income_agri"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="व्यवसाय से वार्षिक आय"
                  value={profile.businessIncome || '0'}
                  fieldKey="income_biz"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="वेतन / सेवा से आय"
                  value={profile.serviceIncome || '0'}
                  fieldKey="income_svc"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="अन्य स्रोतों से आय"
                  value={profile.otherIncome || '0'}
                  fieldKey="income_oth"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="आवेदन का उद्देश्य (Purpose)"
                  value={profile.incomePurpose || 'उच्च शिक्षा एवं छात्रवृत्ति'}
                  fieldKey="income_purpose"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="प्रखंड / अंचल / तहसील"
                  value={profile.address?.tehsil}
                  fieldKey="tehsil_block"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
                <CopyFieldRow
                  label="ग्राम / मोहल्ला"
                  value={profile.address?.streetVillage}
                  fieldKey="village_mohalla"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
              </div>
            </div>
          )}
        </div>

        {/* Back and Next Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onBackToPreview}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← वापस फॉर्म डेटा जांचें</span>
          </button>

          <a
            href={service.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-md shadow-blue-600/20 text-xs flex items-center justify-center gap-2 transition-all"
          >
            <span>सरकारी पोर्टल पर आवेदन भरें ({service.portalName})</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

interface CopyFieldRowProps {
  label: string;
  value?: string;
  fieldKey: string;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
  isTextarea?: boolean;
}

const CopyFieldRow: React.FC<CopyFieldRowProps> = ({
  label,
  value,
  fieldKey,
  copiedKey,
  onCopy,
  isTextarea,
}) => {
  const isCopied = copiedKey === fieldKey;
  const hasVal = Boolean(value?.trim());

  return (
    <div className="p-2 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between gap-2">
      <div className="min-w-0 flex-1">
        <div className="text-[10px] text-slate-500 font-medium">{label}:</div>
        <div
          className={`font-semibold truncate text-[11px] ${
            hasVal ? 'text-slate-900' : 'text-slate-400 italic'
          }`}
          title={value || ''}
        >
          {value || '(खाली / दर्ज नहीं)'}
        </div>
      </div>

      <button
        type="button"
        disabled={!hasVal}
        onClick={() => onCopy(fieldKey, value || '')}
        className={`shrink-0 p-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
          !hasVal
            ? 'opacity-30 cursor-not-allowed text-slate-400 border-slate-200'
            : isCopied
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
        }`}
      >
        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{isCopied ? 'कॉपी!' : 'कॉपी'}</span>
      </button>
    </div>
  );
};
