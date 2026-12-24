import JSZip from 'jszip';
import { CandidateProfile, GovtFormSchema } from '../types';

export async function generateAutoFormExtensionZip(
  profile: CandidateProfile,
  service: GovtFormSchema
): Promise<Blob> {
  const zip = new JSZip();

  // Helper to format DOB from YYYY-MM-DD to DD/MM/YYYY for Indian govt portals
  const formatDobDDMMYYYY = (isoDate?: string): string => {
    if (!isoDate || !isoDate.includes('-')) return isoDate || '';
    const parts = isoDate.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return isoDate;
  };

  const candidateJson = JSON.stringify(
    {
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
      village: profile.address?.village || profile.address?.streetVillage || '',
      streetVillage: profile.address?.streetVillage || profile.address?.village || '',
      postOffice: profile.address?.postOffice || '',
      policeStation: profile.address?.policeStation || '',
      district: profile.address?.district || '',
      subDivision: profile.address?.subDivision || profile.address?.tehsil || '',
      block: profile.address?.block || profile.address?.tehsil || '',
      state: profile.address?.state || 'Bihar',
      pincode: profile.address?.pincode || '',
      annualIncome: profile.annualIncome || String(profile.incomeDetails?.annualIncome || '90000'),
      agricultureIncome: profile.agricultureIncome || String(profile.incomeDetails?.agricultureIncome || '30000'),
      businessIncome: profile.businessIncome || String(profile.incomeDetails?.businessIncome || '60000'),
      serviceIncome: profile.serviceIncome || String(profile.incomeDetails?.govSalary || '0'),
      otherIncome: profile.otherIncome || String(profile.incomeDetails?.otherIncome || '0'),
      incomePurpose: profile.incomePurpose || profile.incomeDetails?.purpose || 'उच्च शिक्षा / छात्रवृत्ति',
      tenthRollNo: profile.education?.tenthRollNo || '',
      tenthBoard: profile.education?.tenthBoard || '',
      tenthPercentage: profile.education?.tenthPercentage || '',
      twelfthRollNo: profile.education?.twelfthRollNo || '',
      incomeDetails: profile.incomeDetails || {
        annualIncome: 90000,
        monthlyIncome: 7500,
        govSalary: 0,
        businessIncome: 60000,
        agricultureIncome: 30000,
        otherIncome: 0,
        profession: 'व्यवसाय / कृषि',
        purpose: 'उच्च शिक्षा एवं छात्रवृत्ति हेतु',
      },
      serviceName: service.title || 'Income Certificate',
    },
    null,
    2
  );

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: 'AutoForm AI - 1-Click Govt Portal Filler',
      version: '1.0.0',
      description: 'One-click instant auto-fill for Bihar ServicePlus, UP e-District, and CSC forms',
      permissions: ['activeTab', 'storage'],
      host_permissions: [
        '*://serviceonline.bihar.gov.in/*',
        '*://edistrict.up.gov.in/*',
        '*://*.serviceonline.gov.in/*',
        '*://*.edistrict.gov.in/*',
        '*://*/*'
      ],
      action: {
        default_popup: 'popup.html',
        default_title: 'AutoForm AI Quick Fill'
      },
      content_scripts: [
        {
          matches: [
            '*://serviceonline.bihar.gov.in/*',
            '*://edistrict.up.gov.in/*',
            '*://*.serviceonline.gov.in/*',
            '*://*.gov.in/*',
            '*://*/*'
          ],
          js: ['content.js'],
          run_at: 'document_idle'
        }
      ]
    },
    null,
    2
  );

  const contentJs = `// AutoForm AI - Automated Content Script for Govt Portals
(function() {
  const CANDIDATE = ${candidateJson};

  function createFloatingButton() {
    if (document.getElementById('autoform-ai-floating-btn')) return;

    const btn = document.createElement('div');
    btn.id = 'autoform-ai-floating-btn';
    btn.innerHTML = \`
      <div style="
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        font-family: system-ui, -apple-system, sans-serif;
      ">
        <button id="autoform-trigger-btn" style="
          background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
          color: #ffffff;
          border: 2px solid #c4b5fd;
          border-radius: 50px;
          padding: 12px 22px;
          font-size: 14px;
          font-weight: 800;
          box-shadow: 0 10px 25px rgba(124, 58, 237, 0.45), 0 0 0 1px rgba(255,255,255,0.3);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.2s ease;
        ">
          <span style="font-size: 18px;">⚡</span>
          <span>1-क्लिक AutoForm भरें (\${CANDIDATE.candidateName || 'आवेदक'})</span>
        </button>
      </div>
    \`;
    document.body.appendChild(btn);

    const trigger = document.getElementById('autoform-trigger-btn');
    if (trigger) {
      trigger.addEventListener('mouseenter', () => {
        trigger.style.transform = 'scale(1.05)';
      });
      trigger.addEventListener('mouseleave', () => {
        trigger.style.transform = 'scale(1)';
      });
      trigger.addEventListener('click', runAutoFill);
    }
  }

  function runAutoFill() {
    let filledCount = 0;

    function getAllDocs() {
      const docs = [document];
      try {
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(f => {
          try {
            if (f.contentDocument) docs.push(f.contentDocument);
          } catch(e) {}
        });
      } catch(e) {}
      return docs;
    }

    function setVal(el, val) {
      if (!el || val === undefined || val === null || val === '') return;
      try {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
        if (descriptor && descriptor.set) {
          descriptor.set.call(el, val);
        } else {
          el.value = val;
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
        el.style.borderColor = '#10b981';
        el.style.backgroundColor = '#ecfdf5';
        el.style.transition = 'all 0.3s ease';
        filledCount++;
      } catch (err) {
        try {
          el.value = val;
          filledCount++;
        } catch(e) {}
      }
    }

    function setSelect(el, textOrVal) {
      if (!el || !textOrVal) return;
      const target = String(textOrVal).toLowerCase().trim();
      let matched = false;
      for (let i = 0; i < el.options.length; i++) {
        const opt = el.options[i];
        const optText = (opt.textContent || opt.text || '').toLowerCase().trim();
        const optVal = (opt.value || '').toLowerCase().trim();
        if (optText === target || optVal === target || (target.length > 2 && (optText.includes(target) || target.includes(optText)))) {
          el.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (matched) {
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
        el.style.borderColor = '#10b981';
        el.style.backgroundColor = '#ecfdf5';
        filledCount++;
      }
    }

    function setRadio(doc, keywords) {
      const radios = doc.querySelectorAll('input[type="radio"]');
      for (const r of radios) {
        const ctx = ((r.id || '') + ' ' + (r.name || '') + ' ' + (r.value || '') + ' ' + (r.getAttribute('aria-label') || '')).toLowerCase();
        let labelText = '';
        if (r.id) {
          const lbl = doc.querySelector('label[for="' + r.id + '"]');
          if (lbl) labelText += ' ' + lbl.textContent;
        }
        if (r.parentElement) labelText += ' ' + r.parentElement.textContent;
        const total = (ctx + ' ' + labelText).toLowerCase();

        const match = keywords.some(k => total.includes(k.toLowerCase()));
        if (match) {
          r.checked = true;
          r.dispatchEvent(new Event('change', { bubbles: true }));
          r.dispatchEvent(new Event('click', { bubbles: true }));
          filledCount++;
          break;
        }
      }
    }

    const docs = getAllDocs();
    docs.forEach(doc => {
      // 0. Bihar RTPS Form-XV Direct Target IDs (Exact 1:1 Match)
      const directIds = {
        'txtapplicantnameeng': CANDIDATE.candidateName,
        'txtapplicantnamehin': CANDIDATE.candidateNameHindi || CANDIDATE.candidateName,
        'txtapplicantfathereng': CANDIDATE.fatherName,
        'txtapplicantfatherhin': CANDIDATE.fatherNameHindi || CANDIDATE.fatherName,
        'txtapplicantmothereng': CANDIDATE.motherName,
        'txtapplicantmotherhin': CANDIDATE.motherNameHindi || CANDIDATE.motherName,
        'txtapplicanthusbandeng': CANDIDATE.husbandName,
        'txtapplicanthusbandhin': CANDIDATE.husbandNameHindi,
        'txtmobileno': CANDIDATE.mobileNumber,
        'txtemail': CANDIDATE.email,
        'txtwardno': CANDIDATE.wardNo,
        'txtvillage': CANDIDATE.village || CANDIDATE.streetVillage,
        'txtpostoffice': CANDIDATE.postOffice,
        'txtpincode': CANDIDATE.pincode,
        'txtincomepurpose': CANDIDATE.incomePurpose || 'उच्च शिक्षा / छात्रवृत्ति',
        'txtincomeservice': CANDIDATE.serviceIncome || '0',
        'txtincomebusiness': CANDIDATE.businessIncome || '0',
        'txtincomeagri': CANDIDATE.agricultureIncome || '0',
        'txtincomeother': CANDIDATE.otherIncome || '0',
        'txtannualincome': CANDIDATE.annualIncome || '90000',
        'txtdob': CANDIDATE.dobSlash || CANDIDATE.dob,
        'txtaadhaar': CANDIDATE.aadhaarNumber,
        'txtaadhar': CANDIDATE.aadhaarNumber
      };

      for (const [id, val] of Object.entries(directIds)) {
        if (val) {
          try {
            const directEl = doc.getElementById(id);
            if (directEl) setVal(directEl, val);
          } catch(e) {}
        }
      }

      // 1. Gender Radio
      const g = (CANDIDATE.gender || '').toLowerCase();
      if (g.includes('m') || g.includes('पुरुष') || g.includes('male')) {
        setRadio(doc, ['male', 'पुरुष', 'm']);
      } else if (g.includes('f') || g.includes('महिला') || g.includes('female') || g.includes('स्त्री')) {
        setRadio(doc, ['female', 'स्त्री', 'महिला', 'f']);
      }

      // 2. Salutation Select
      doc.querySelectorAll('select').forEach(sel => {
        const ctx = ((sel.name || '') + ' ' + (sel.id || '') + ' ' + (sel.parentElement?.textContent || '')).toLowerCase();
        if (ctx.includes('salutation') || ctx.includes('अभिवादन')) {
          const isFemale = g.includes('f') || g.includes('महिला') || g.includes('female');
          setSelect(sel, isFemale ? 'श्रीमती' : 'श्री');
        }
        if (ctx.includes('state') || ctx.includes('राज्य')) setSelect(sel, CANDIDATE.state || 'Bihar');
        if (ctx.includes('district') || ctx.includes('जिला')) setSelect(sel, CANDIDATE.district);
        if (ctx.includes('subdivision') || ctx.includes('अनुमंडल')) setSelect(sel, CANDIDATE.subDivision);
        if (ctx.includes('block') || ctx.includes('प्रखंड')) setSelect(sel, CANDIDATE.block);
        if (ctx.includes('profession') || ctx.includes('पेशा')) setSelect(sel, CANDIDATE.incomeDetails?.profession || 'Business');
      });

      // 3. Inputs & Textareas
      const inputs = doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="radio"]):not([type="checkbox"]), textarea');
      inputs.forEach(el => {
        const id = (el.id || '').toLowerCase();
        const name = (el.name || '').toLowerCase();
        const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
        let labelText = '';
        if (el.id) {
          const lbl = doc.querySelector('label[for="' + el.id + '"]');
          if (lbl) labelText += ' ' + lbl.textContent;
        }
        if (el.parentElement) labelText += ' ' + el.parentElement.textContent;
        const prevTd = el.closest('td')?.previousElementSibling;
        if (prevTd) labelText += ' ' + prevTd.textContent;

        const ctx = (id + ' ' + name + ' ' + placeholder + ' ' + labelText).toLowerCase();

        // Applicant Name (Hindi vs English)
        if (ctx.includes('hindi') || ctx.includes('हिंदी') || ctx.includes('आवेदक का नाम') || ctx.includes('आवेदिका का नाम')) {
          if (ctx.includes('father') || ctx.includes('पिता')) {
            setVal(el, CANDIDATE.fatherNameHindi || CANDIDATE.fatherName);
            return;
          }
          if (ctx.includes('mother') || ctx.includes('माता')) {
            setVal(el, CANDIDATE.motherNameHindi || CANDIDATE.motherName);
            return;
          }
          setVal(el, CANDIDATE.candidateNameHindi || CANDIDATE.candidateName);
          return;
        }

        // Applicant Name English
        if (ctx.includes('applicant_name') || ctx.includes('applname') || ctx.includes('applicant') || ctx.includes('candidate') || ctx.includes('fullname')) {
          if (!ctx.includes('father') && !ctx.includes('mother') && !ctx.includes('husband')) {
            setVal(el, CANDIDATE.candidateName);
            return;
          }
        }

        // Father
        if (ctx.includes('father') || ctx.includes('पिता')) {
          setVal(el, CANDIDATE.fatherName);
          return;
        }

        // Mother
        if (ctx.includes('mother') || ctx.includes('माता')) {
          setVal(el, CANDIDATE.motherName);
          return;
        }

        // Mobile
        if (ctx.includes('mobile') || ctx.includes('phone') || ctx.includes('मोबाइल') || ctx.includes('दूरभाष')) {
          setVal(el, CANDIDATE.mobileNumber);
          return;
        }

        // Email
        if (ctx.includes('email') || ctx.includes('mail') || ctx.includes('ईमेल')) {
          setVal(el, CANDIDATE.email);
          return;
        }

        // Aadhaar
        if (ctx.includes('aadhaar') || ctx.includes('aadhar') || ctx.includes('आधार')) {
          setVal(el, CANDIDATE.aadhaarNumber);
          return;
        }

        // Address Fields
        if (ctx.includes('village') || ctx.includes('ग्राम') || ctx.includes('मोहल्ला')) {
          setVal(el, CANDIDATE.village || CANDIDATE.fullAddress);
          return;
        }
        if (ctx.includes('post') || ctx.includes('डाकघर')) {
          setVal(el, CANDIDATE.postOffice);
          return;
        }
        if (ctx.includes('police') || ctx.includes('thana') || ctx.includes('थाना')) {
          setVal(el, CANDIDATE.policeStation);
          return;
        }
        if (ctx.includes('pincode') || ctx.includes('pin') || ctx.includes('पिन')) {
          setVal(el, CANDIDATE.pincode);
          return;
        }

        // Income Certificate specific fields (Form-XV)
        if (ctx.includes('gov') || ctx.includes('सरकारी सेवा')) {
          setVal(el, String(CANDIDATE.incomeDetails?.govSalary || 0));
          return;
        }
        if (ctx.includes('business') || ctx.includes('व्यवसाय')) {
          setVal(el, String(CANDIDATE.incomeDetails?.businessIncome || 60000));
          return;
        }
        if (ctx.includes('agri') || ctx.includes('कृषि')) {
          setVal(el, String(CANDIDATE.incomeDetails?.agricultureIncome || 30000));
          return;
        }
        if (ctx.includes('other') || ctx.includes('अन्य')) {
          setVal(el, String(CANDIDATE.incomeDetails?.otherIncome || 0));
          return;
        }
        if (ctx.includes('total') || ctx.includes('कुल') || ctx.includes('annual_income') || ctx.includes('वार्षिक आय')) {
          setVal(el, String(CANDIDATE.incomeDetails?.annualIncome || 90000));
          return;
        }
        if (ctx.includes('purpose') || ctx.includes('उद्देश्य')) {
          setVal(el, CANDIDATE.incomeDetails?.purpose || 'उच्च शिक्षा एवं छात्रवृत्ति हेतु');
          return;
        }
      });
    });

    // Show completion banner
    let banner = document.getElementById('autoform-ai-success-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'autoform-ai-success-banner';
      banner.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#065f46;color:#ffffff;padding:16px 28px;border-radius:16px;font-size:15px;font-weight:700;z-index:9999999;box-shadow:0 12px 30px rgba(0,0,0,0.3);border:2px solid #34d399;font-family:system-ui,sans-serif;text-align:center;animation:fadeIn 0.3s ease;';
      document.body.appendChild(banner);
    }
    banner.innerHTML = '⚡ AutoForm AI: ' + filledCount + ' फ़ील्ड्स स्वतः भर दिए गए! (कृपया कैप्चा देखकर सबमिट करें)';
    setTimeout(() => { if (banner) banner.remove(); }, 6000);
  }

  // Hover / Focus Popup on ANY blank box
  let activeBoxPopup = null;
  function showBoxPopup(el) {
    if (!el || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;
    if (activeBoxPopup) activeBoxPopup.remove();

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const popup = document.createElement('div');
    activeBoxPopup = popup;
    popup.id = 'autoform-box-popup';
    const topPos = Math.max(10, rect.top - 46);
    const leftPos = Math.max(10, rect.left);

    popup.style.cssText = 'position:fixed;top:' + topPos + 'px;left:' + leftPos + 'px;z-index:9999999;background:linear-gradient(135deg,#1e1b4b,#3b0764);color:#ffffff;padding:8px 14px;border-radius:12px;font-size:12px;font-weight:bold;box-shadow:0 10px 25px rgba(0,0,0,0.4);border:2px solid #c084fc;cursor:pointer;display:flex;align-items:center;gap:8px;font-family:system-ui,-apple-system,sans-serif;white-space:nowrap;user-select:none;';
    popup.innerHTML = '<span style="font-size:16px;">⚡</span><span>AutoForm भरें: <strong>' + (CANDIDATE.candidateName || 'आवेदक') + '</strong></span><span style="background:#22c55e;color:#052e16;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:900;">1-क्लिक</span><span id="autoform-close-x" style="margin-left:4px;opacity:0.7;padding:0 4px;font-size:14px;">✕</span>';

    popup.addEventListener('click', function(e) {
      if (e.target && e.target.id === 'autoform-close-x') {
        e.stopPropagation();
        popup.remove();
        activeBoxPopup = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      runAutoFill();
      popup.remove();
      activeBoxPopup = null;
    });

    document.body.appendChild(popup);

    setTimeout(function() {
      if (activeBoxPopup === popup) {
        popup.remove();
        activeBoxPopup = null;
      }
    }, 7000);
  }

  function attachInputListeners() {
    const docs = getAllDocs();
    docs.forEach(function(doc) {
      const inputs = doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select');
      inputs.forEach(function(input) {
        if (input._autoformAttached) return;
        input._autoformAttached = true;
        input.addEventListener('focus', function() { showBoxPopup(input); });
        input.addEventListener('mouseenter', function() { showBoxPopup(input); });
        input.addEventListener('touchstart', function() { showBoxPopup(input); }, { passive: true });
      });
    });
  }

  // Auto-mount button and listeners after load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      createFloatingButton();
      attachInputListeners();
    });
  } else {
    setTimeout(function() {
      createFloatingButton();
      attachInputListeners();
    }, 800);
  }

  // Periodic check for dynamically loaded forms (Bihar RTPS / ServicePlus ajax)
  setInterval(attachInputListeners, 1500);
})();
`;

  const popupHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>AutoForm AI</title>
  <style>
    body { width: 320px; font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: #0f172a; color: #f8fafc; }
    h3 { margin: 0 0 6px 0; font-size: 16px; color: #a78bfa; display: flex; align-items: center; gap: 8px; }
    p { font-size: 12px; color: #94a3b8; margin: 0 0 14px 0; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 12px; margin-bottom: 14px; font-size: 12px; }
    .card-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .card-label { color: #94a3b8; }
    .card-val { font-weight: bold; color: #f1f5f9; }
    button { width: 100%; background: #7c3aed; color: #fff; border: none; padding: 12px; border-radius: 10px; font-size: 14px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
    button:hover { background: #6d28d9; }
    .footer { text-align: center; margin-top: 10px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <h3>⚡ AutoForm AI Quick Fill</h3>
  <p>CSC एवं सरकारी फॉर्म 1-क्लिक ऑटो-फिल</p>

  <div class="card">
    <div class="card-row"><span class="card-label">आवेदक:</span><span class="card-val">${profile.candidateName || 'N/A'}</span></div>
    <div class="card-row"><span class="card-label">पिता:</span><span class="card-val">${profile.fatherName || 'N/A'}</span></div>
    <div class="card-row"><span class="card-label">मोबाइल:</span><span class="card-val">${profile.mobileNumber || 'N/A'}</span></div>
    <div class="card-row"><span class="card-label">वार्षिक आय:</span><span class="card-val">₹${profile.incomeDetails?.annualIncome || 90000}</span></div>
  </div>

  <button id="fillBtn">⚡ इस पेज को ऑटो-फिल करें</button>
  <div class="footer">AutoForm AI • CSC & Cyber Cafe Assistant</div>

  <script src="popup.js"></script>
</body>
</html>
`;

  const popupJs = `document.getElementById('fillBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    window.close();
  }
});
`;

  const readmeTxt = `AutoForm AI - 1-Click Extension Setup Guide
=============================================
1. कंप्यूटर पर (Chrome, Edge, Brave):
   - इस Zip फाइल को अनज़िप (Extract) करें।
   - Chrome में एड्रेस बार में टाइप करें: chrome://extensions
   - ऊपर दाईं तरफ "Developer mode" का टॉगल ON करें।
   - ऊपर बाईं तरफ "Load unpacked" बटन दबाएं और एक्सट्रैक्ट किए गए फोल्डर को चुनें।
   - एक्सटेंशन तैयार है! अब जब भी आप serviceonline.bihar.gov.in या edistrict पोर्टल खोलेंगे,
     स्क्रीन पर खुद-ब-खुद "⚡ 1-क्लिक AutoForm भरें" का फ्लोटिंग बटन आ जाएगा!

2. मोबाइल पर (Android Phone):
   - Google Play Store से "Kiwi Browser" इनस्टॉल करें (यह क्रोम एक्सटेंशन सपोर्ट करता है)।
   - Kiwi Browser में तीन डॉट्स > Extensions > "Developer mode" ON करें।
   - "+ (from .zip/.crx)" पर क्लिक करके यह Zip फाइल सेलेक्ट करें।
   - अब मोबाइल में भी 1-क्लिक में सरकारी फॉर्म भरें!
`;

  zip.file('manifest.json', manifestJson);
  zip.file('content.js', contentJs);
  zip.file('popup.html', popupHtml);
  zip.file('popup.js', popupJs);
  zip.file('candidateData.json', candidateJson);
  zip.file('README.txt', readmeTxt);

  return await zip.generateAsync({ type: 'blob' });
}
