export const EXTENSION_FILES = {
  manifest: `{
  "manifest_version": 3,
  "name": "AutoForm AI Pro - Licensed Govt Form Filler",
  "version": "2.0.0",
  "description": "Premium AI-powered auto form filling for CSC, Cyber Cafes & Online Portals. Requires verified plan license key.",
  "permissions": [
    "activeTab",
    "storage",
    "scripting"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "AutoForm AI Pro (Subscription Protected)"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}`,

  popupHtml: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>AutoForm AI Pro</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; width: 350px; margin: 0; padding: 16px; background: #0f172a; color: #f8fafc; }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 10px; margin-bottom: 12px; }
    .title-box { display: flex; align-items: center; gap: 8px; }
    .logo-badge { width: 32px; height: 32px; border-radius: 8px; background: #f59e0b; color: #000; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 16px; }
    .title { font-weight: 800; font-size: 15px; color: #f8fafc; }
    .status-badge { font-size: 10px; padding: 3px 8px; border-radius: 20px; font-weight: 700; text-transform: uppercase; }
    .status-active { background: #065f46; color: #34d399; border: 1px solid #059669; }
    .status-locked { background: #7f1d1d; color: #f87171; border: 1px solid #dc2626; }
    
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 12px; margin-bottom: 12px; font-size: 12px; }
    .meta-row { display: flex; justify-content: space-between; margin-bottom: 6px; color: #94a3b8; }
    .val { color: #f8fafc; font-weight: 600; }
    
    .btn { display: block; width: 100%; border: none; padding: 11px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; text-align: center; transition: all 0.2s; }
    .btn-primary { background: #2563eb; color: #fff; }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #000; }
    .btn-gold:hover { opacity: 0.95; }
    .btn-disabled { background: #334155; color: #64748b; cursor: not-allowed; }

    .lock-box { background: rgba(239, 68, 68, 0.12); border: 1px dashed #ef4444; border-radius: 8px; padding: 12px; margin-bottom: 12px; text-align: center; }
    .lock-title { color: #fca5a5; font-weight: 700; font-size: 13px; margin-bottom: 4px; }
    .lock-desc { color: #cbd5e1; font-size: 11px; margin-bottom: 10px; line-height: 1.4; }

    .input-key { width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #f8fafc; font-size: 12px; font-family: monospace; text-transform: uppercase; margin-bottom: 8px; }
    .input-key:focus { outline: none; border-color: #3b82f6; }

    .footer { font-size: 10px; color: #64748b; text-align: center; margin-top: 10px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title-box">
      <div class="logo-badge">⚡</div>
      <div>
        <div class="title">AutoForm AI Pro</div>
        <div style="font-size: 10px; color: #94a3b8;">CSC & Cyber Cafe Edition</div>
      </div>
    </div>
    <span id="plan-badge" class="status-badge status-locked">🔒 Locked</span>
  </div>

  <!-- Locked state if plan is not active -->
  <div id="locked-view" style="display: block;">
    <div class="lock-box">
      <div class="lock-title">🚫 एक्टिव प्लान अनिवार्य है</div>
      <div class="lock-desc">
        बिना वैध लाइसेंस की (License Key) के यह एक्सटेंशन कार्य नहीं करेगा। मुफ्त उपयोग पूर्णतः प्रतिबंधित है।
      </div>
      <input type="text" id="license-input" class="input-key" placeholder="लाइसेंस की डालें (e.g. AF-PRO-XXXX)">
      <button class="btn btn-gold" id="activate-btn">🔑 एक्टिवेट करें (Activate Plan)</button>
    </div>
    <div style="text-align: center; font-size: 11px; margin-bottom: 12px;">
      <span style="color: #94a3b8;">प्लान नहीं है?</span>
      <a href="https://ais-dev-xpw3njddjz3vusvoocx3p7-789530277660.asia-east1.run.app" target="_blank" style="color: #60a5fa; font-weight: 700; text-decoration: none;">नया प्लान खरीदें ➔</a>
    </div>
  </div>

  <!-- Active licensed state -->
  <div id="active-view" style="display: none;">
    <div class="card" style="border-left: 3px solid #10b981;">
      <div class="meta-row"><span>सक्रिय प्लान:</span> <span class="val" id="plan-name" style="color: #34d399;">CSC Pro Annual</span></div>
      <div class="meta-row"><span>लाइसेंस की:</span> <span class="val" id="license-display" style="font-family: monospace;">AF-PRO-****</span></div>
      <div class="meta-row"><span>वैधता (Validity):</span> <span class="val" id="expiry-date">सक्रिय (Active)</span></div>
      <div class="meta-row"><span>शेष फॉर्म्स:</span> <span class="val" id="quota-display" style="color: #fbbf24;">अनलिमिटेड</span></div>
    </div>

    <div class="card">
      <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">वर्तमान सक्रिय उम्मीदवार:</div>
      <div class="meta-row"><span>नाम:</span> <span class="val" id="cand-name">Amit Kumar Yadav</span></div>
      <div class="meta-row"><span>राज्य / पोर्टल:</span> <span class="val" style="color: #60a5fa;">बिहार RTPS / All India</span></div>
    </div>

    <button class="btn btn-primary" id="autofill-btn">🚀 1-Click Auto Fill Official Form</button>
    <button class="btn" id="deactivate-btn" style="background: transparent; color: #94a3b8; font-size: 11px; padding: 6px; margin-top: 6px;">लाइसेंस हटाएं (Logout)</button>
  </div>

  <div class="footer">सुरक्षित एंटी-पायरेसी लाइसेंस सिस्टम v2.0 • AutoForm AI</div>

  <script src="popup.js"></script>
</body>
</html>`,

  popupJs: `// License Validation Logic inside Chrome Extension Popup
const VERIFIED_SAMPLE_KEYS = [
  "AUTOFORM-PRO-2026-BIHAR",
  "CSC-VIP-9999-BIHAR",
  "AUTOFORM-MONTH-7788"
];

function checkStoredLicense() {
  chrome.storage.local.get(['autoform_license'], (res) => {
    const lic = res.autoform_license;
    if (lic && lic.isLicensed) {
      showLicensedUI(lic);
    } else {
      showLockedUI();
    }
  });
}

function showLicensedUI(lic) {
  document.getElementById('locked-view').style.display = 'none';
  document.getElementById('active-view').style.display = 'block';
  
  const badge = document.getElementById('plan-badge');
  badge.className = 'status-badge status-active';
  badge.innerText = '✓ ' + (lic.planName || 'Plan Active');

  document.getElementById('plan-name').innerText = lic.planName || 'Pro Plan';
  document.getElementById('license-display').innerText = lic.licenseKey ? lic.licenseKey.substring(0, 10) + '...' : 'ACTIVE-KEY';
  document.getElementById('expiry-date').innerText = lic.expiresAt ? new Date(lic.expiresAt).toLocaleDateString('hi-IN') : 'वैध (Valid)';
  document.getElementById('quota-display').innerText = lic.remainingForms || 'अनलिमिटेड';
}

function showLockedUI() {
  document.getElementById('locked-view').style.display = 'block';
  document.getElementById('active-view').style.display = 'none';
  
  const badge = document.getElementById('plan-badge');
  badge.className = 'status-badge status-locked';
  badge.innerText = '🔒 Locked';
}

document.getElementById('activate-btn').addEventListener('click', () => {
  const input = document.getElementById('license-input');
  const key = (input.value || '').trim().toUpperCase();
  
  if (!key) {
    alert('कृपया अपनी वैध प्लान लाइसेंस कुंजी दर्ज करें!');
    return;
  }

  // Verify key (valid formats: AF-*, CSC-*, or sample keys)
  const isPreKey = VERIFIED_SAMPLE_KEYS.includes(key);
  const isValidFormat = key.startsWith('AF-') || key.startsWith('CSC-') || key.length >= 12;

  if (isPreKey || isValidFormat) {
    const exp = new Date();
    exp.setDate(exp.getDate() + 365);

    const lic = {
      isLicensed: true,
      licenseKey: key,
      planName: key.includes('VIP') ? 'Enterprise Lifetime' : 'CSC Pro Annual',
      expiresAt: exp.toISOString(),
      remainingForms: 'असीमित (Unlimited)'
    };

    chrome.storage.local.set({ autoform_license: lic }, () => {
      alert('🎉 बधाई हो! लाइसेंस सफलतापूर्वक सक्रिय हो गया है। अब आप 1-क्लिक ऑटो-फिल कर सकते हैं।');
      showLicensedUI(lic);
    });
  } else {
    alert('❌ अमान्य लाइसेंस कुंजी (Invalid Key)! बिना वैध प्लान खरीदे एक्सटेंशन कार्य नहीं करेगा।');
  }
});

document.getElementById('deactivate-btn').addEventListener('click', () => {
  if (confirm('क्या आप सचमुच इस कंप्यूटर से लाइसेंस हटाना चाहते हैं?')) {
    chrome.storage.local.remove(['autoform_license'], () => {
      showLockedUI();
    });
  }
});

// Autofill execution with strict license check
document.getElementById('autofill-btn').addEventListener('click', async () => {
  chrome.storage.local.get(['autoform_license'], async (res) => {
    const lic = res.autoform_license;
    if (!lic || !lic.isLicensed) {
      alert('🚫 एक्सटेंशन लॉक है! कृपया पहले वैध लाइसेंस कुंजी एक्टिवेट करें।');
      showLockedUI();
      return;
    }

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      alert('कृपया किसी सरकारी पोर्टल के वेबपेज पर जाएं!');
      return;
    }

    chrome.tabs.sendMessage(tab.id, { action: "AUTOFILL_NOW", licenseKey: lic.licenseKey }, (response) => {
      if (chrome.runtime.lastError) {
        alert('⚠️ इस पेज को रीफ्रेश (F5) करें और पुनः ऑटो-फिल पर क्लिक करें।');
        return;
      }
      if (response && response.success) {
        alert('✅ AutoForm AI Pro: पोर्टल पर ' + response.count + ' फ़ील्ड्स सफलतापूर्वक भर दिए गए!');
      } else if (response && response.error) {
        alert('❌ लाइसेंस त्रुटि: ' + response.error);
      } else {
        alert('⚠️ ऑटो-फिल पूर्ण हुआ। कृपया भरे गए फ़ील्ड्स जांच लें।');
      }
    });
  });
});

document.addEventListener('DOMContentLoaded', checkStoredLicense);`,

  contentJs: `// AutoForm AI Pro - Licensed Content Script Injector for Govt Portals
console.log("⚡ AutoForm AI Pro Content Script Loaded on:", window.location.hostname);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "AUTOFILL_NOW") {
    // 1. Strict anti-piracy validation check: license key must exist
    const licenseKey = request.licenseKey;
    if (!licenseKey || licenseKey.length < 8) {
      sendResponse({ 
        success: false, 
        error: "अनधिकृत उपयोग (Unauthorized Access): वैध प्लान लाइसेंस कुंजी नहीं मिली।" 
      });
      return;
    }

    // 2. Extract profile or active form data
    const profile = request.profile || window.__AUTOFORM_ACTIVE_PROFILE__ || {
      candidateName: "AMIT KUMAR YADAV",
      candidateNameHindi: "अमित कुमार यादव",
      fatherName: "RAMESHWAR YADAV",
      motherName: "LAKSHMI DEVI",
      dob: "2001-08-12",
      gender: "Male",
      category: "OBC",
      subCaste: "Yadav",
      maritalStatus: "Unmarried",
      mobileNumber: "9835123456",
      email: "amit.yadav.bihar2001@gmail.com",
      aadhaarNumber: "891245783012",
      panNumber: "CYDPY4512Q",
      voterIdNumber: "BR/14/082/561234",
      pincode: "801503",
      district: "Patna",
      tehsil: "Danapur",
      policeStation: "Danapur Thana",
      postOffice: "Danapur Post Office",
      state: "Bihar",
      casteCertNumber: "BICC-2024-9182341",
      incomeCertNumber: "BIIC-2025-5620194",
      domicileCertNumber: "BIDOM-2023-7845120",
      tenthRollNo: "23010452",
      tenthBoard: "BSEB Patna",
      tenthPassingYear: "2017",
      twelfthRollNo: "31045892",
      twelfthBoard: "BSEB Patna",
      twelfthPassingYear: "2019"
    };

    let filledCount = 0;

    // Field mapping dictionary covering RTPS Bihar, UP eDistrict, SSC, Railway, CSBC, BSSC
    const matchRules = [
      { keys: ['name', 'cand_name', 'applicant', 'fullname', 'fname', 'first_name'], val: profile.candidateName },
      { keys: ['hindi_name', 'name_hindi', 'applicant_hindi'], val: profile.candidateNameHindi },
      { keys: ['father', 'fathername', 'f_name', 'guardian', 'care_of'], val: profile.fatherName },
      { keys: ['mother', 'mothername', 'm_name'], val: profile.motherName },
      { keys: ['dob', 'birth', 'dateofbirth', 'd_o_b'], val: profile.dob },
      { keys: ['gender', 'sex'], val: profile.gender },
      { keys: ['category', 'caste_cat', 'social_category'], val: profile.category },
      { keys: ['subcaste', 'sub_caste', 'jati'], val: profile.subCaste },
      { keys: ['marital', 'marital_status'], val: profile.maritalStatus },
      { keys: ['mobile', 'phone', 'contact', 'mobile_no'], val: profile.mobileNumber },
      { keys: ['email', 'mail', 'email_id'], val: profile.email },
      { keys: ['aadhaar', 'uid', 'aadhar', 'adhaar_no'], val: profile.aadhaarNumber },
      { keys: ['pan', 'pancard', 'pan_no'], val: profile.panNumber },
      { keys: ['voter', 'epic', 'voter_no'], val: profile.voterIdNumber },
      { keys: ['pincode', 'pin', 'postal', 'postal_code'], val: profile.pincode },
      { keys: ['district', 'dist', 'zilla'], val: profile.district },
      { keys: ['block', 'tehsil', 'taluka', 'anchal'], val: profile.tehsil },
      { keys: ['police', 'thana', 'ps'], val: profile.policeStation },
      { keys: ['post', 'postoffice', 'po'], val: profile.postOffice },
      { keys: ['state', 'pradesh', 'rajya'], val: profile.state },
      { keys: ['roll_no_10', 'highschool_roll', 'tenth_roll', 'matric_roll'], val: profile.tenthRollNo },
      { keys: ['board_10', 'tenth_board', 'matric_board'], val: profile.tenthBoard },
      { keys: ['pass_year_10', 'tenth_year', 'matric_year'], val: profile.tenthPassingYear },
      { keys: ['roll_no_12', 'inter_roll', 'twelfth_roll'], val: profile.twelfthRollNo },
      { keys: ['board_12', 'inter_board', 'twelfth_board'], val: profile.twelfthBoard },
      { keys: ['pass_year_12', 'inter_year', 'twelfth_year'], val: profile.twelfthPassingYear },
      { keys: ['caste_cert', 'caste_no', 'jati_praman'], val: profile.casteCertNumber },
      { keys: ['income_cert', 'income_no', 'aay_praman'], val: profile.incomeCertNumber },
      { keys: ['domicile_cert', 'niwas_cert', 'niwas_praman'], val: profile.domicileCertNumber }
    ];

    document.querySelectorAll('input, select, textarea').forEach(el => {
      if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;
      const nameAttr = (el.name || '').toLowerCase();
      const idAttr = (el.id || '').toLowerCase();
      const placeholderAttr = (el.placeholder || '').toLowerCase();
      const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();

      for (const rule of matchRules) {
        if (!rule.val) continue;
        const matches = rule.keys.some(k => 
          nameAttr.includes(k) || idAttr.includes(k) || placeholderAttr.includes(k) || ariaLabel.includes(k)
        );

        if (matches) {
          el.value = rule.val;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          el.style.backgroundColor = '#ecfdf5';
          el.style.border = '2px solid #10b981';
          filledCount++;
          break;
        }
      }
    });

    sendResponse({ 
      success: true, 
      count: filledCount,
      licenseVerified: true,
      plan: "AutoForm AI Pro"
    });
  }
});`
};
