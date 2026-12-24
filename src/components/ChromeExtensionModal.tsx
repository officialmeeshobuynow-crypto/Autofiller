import React, { useState } from 'react';
import { 
  Chrome, 
  Download, 
  Copy, 
  Check, 
  FileCode2, 
  ExternalLink, 
  HelpCircle,
  Sparkles,
  ShieldCheck,
  Lock,
  Crown,
  Key,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { EXTENSION_FILES } from '../utils/extensionBundle';
import { getStoredLicense, verifyLicenseKey } from '../utils/licenseManager';
import { LicenseStatus } from '../types';

interface ChromeExtensionModalProps {
  onOpenPricing?: () => void;
}

export const ChromeExtensionModal: React.FC<ChromeExtensionModalProps> = ({
  onOpenPricing
}) => {
  const [activeFile, setActiveFile] = useState<'manifest' | 'contentJs' | 'popupHtml' | 'popupJs'>('manifest');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>(getStoredLicense());
  const [licenseInput, setLicenseInput] = useState('');
  const [quickActivationMsg, setQuickActivationMsg] = useState<string | null>(null);

  const getCodeContent = () => {
    switch (activeFile) {
      case 'manifest':
        return EXTENSION_FILES.manifest;
      case 'contentJs':
        return EXTENSION_FILES.contentJs;
      case 'popupHtml':
        return EXTENSION_FILES.popupHtml;
      case 'popupJs':
        return EXTENSION_FILES.popupJs;
    }
  };

  const handleCopy = (key: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(key);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  // Download all 4 files sequentially
  const handleDownloadAllFiles = () => {
    const files = [
      { name: 'manifest.json', content: EXTENSION_FILES.manifest, type: 'application/json' },
      { name: 'popup.html', content: EXTENSION_FILES.popupHtml, type: 'text/html' },
      { name: 'popup.js', content: EXTENSION_FILES.popupJs, type: 'application/javascript' },
      { name: 'content.js', content: EXTENSION_FILES.contentJs, type: 'application/javascript' }
    ];

    files.forEach((file, index) => {
      setTimeout(() => {
        const blob = new Blob([file.content], { type: file.type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, index * 300);
    });
  };

  const handleQuickActivate = async () => {
    if (!licenseInput.trim()) return;
    const res = await verifyLicenseKey(licenseInput.trim());
    if (res.success) {
      setLicenseStatus(getStoredLicense());
      setQuickActivationMsg(`✓ ${res.message}`);
    } else {
      setQuickActivationMsg(`✕ ${res.message}`);
    }
  };


  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-purple-950 via-slate-900 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-purple-800/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-lg">
                <Chrome className="w-7 h-7" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/30 text-purple-200 text-xs font-semibold mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Manifest V3 • लाइसेंस प्रोटेक्टेड v2.0
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  AutoForm AI Pro क्रोम एक्सटेंशन
                </h2>
              </div>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              यह क्रोम एक्सटेंशन सरकारी जॉब पोर्टल्स (SSC, BSSC, CSBC, Railway) एवं राज्य सेवा पोर्टल्स (Bihar RTPS, UP e-District) पर केवल 1-क्लिक में फॉर्म भरने की सुविधा देता है। 
              <strong> मुफ्त उपयोग को रोकने के लिए इस एक्सटेंशन में अनिवार्य प्लान सब्सक्रिप्शन सिस्टम लागू है।</strong>
            </p>
          </div>

          {/* Licensing Status Box */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 shrink-0 text-center sm:text-right min-w-[260px] space-y-3">
            <div className="text-xs text-slate-400">एक्सटेंशन लाइसेंस स्थिति:</div>
            {licenseStatus.isLicensed ? (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400 text-xs font-black">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>सक्रिय प्लान (Licensed)</span>
                </div>
                <div className="text-sm font-extrabold text-white">{licenseStatus.planName}</div>
                <div className="text-[11px] text-slate-300 font-mono">की: {licenseStatus.licenseKey?.substring(0, 10)}...</div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-400 text-xs font-black">
                  <Lock className="w-3.5 h-3.5 text-red-400" />
                  <span>लॉक है (Plan Required)</span>
                </div>
                <div className="text-[11px] text-slate-300">बिना प्लान के एक्सटेंशन कार्य नहीं करेगा</div>
                {onOpenPricing && (
                  <button
                    onClick={onOpenPricing}
                    className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>प्लान देखें और खरीदें ➔</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan Protection Notice Bar */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-amber-950 text-sm">एंटी-पायरेसी एवं लाइसेंसिंग प्रोटेक्शन सक्रिय</div>
            <p className="text-amber-800 text-[11px]">
              एक्सटेंशन के अंदर <strong>content.js</strong> और <strong>popup.js</strong> में सख्त की-वेरिफिकेशन कोड एम्बेडेड है। बिना वैध लाइसेंस के ऑटो-फिल रिक्वेस्ट ब्लॉक हो जाती है।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={licenseInput}
            onChange={(e) => setLicenseInput(e.target.value.toUpperCase())}
            placeholder="लाइसेंस की डालें"
            className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-mono font-bold uppercase w-44"
          />
          <button
            onClick={handleQuickActivate}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
          >
            एक्टिवेट
          </button>
        </div>
      </div>

      {quickActivationMsg && (
        <div className="p-3 bg-slate-900 text-white text-xs rounded-xl font-mono">
          {quickActivationMsg}
        </div>
      )}

      {/* 4-Step Installation Guide (Hindi) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-purple-600" />
          <span>क्रोम ब्राउज़र में एक्सटेंशन कैसे लगाएं (4 आसान स्टेप्स):</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
              1
            </div>
            <div className="font-bold text-slate-800">4 फाइलें डाउनलोड करें</div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              नीचे <strong>"एक्सटेंशन की सभी 4 फाइलें डाउनलोड करें"</strong> पर क्लिक करके एक खाली फोल्डर (e.g. <code>autoform-extension</code>) में सेव करें।
            </p>
          </div>

          <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
              2
            </div>
            <div className="font-bold text-slate-800">Extensions पेज खोलें</div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              क्रोम ब्राउज़र में नया टैब खोलकर एड्रेस बार में टाइप करें: <br />
              <code className="bg-white px-1 py-0.5 rounded text-purple-800 font-mono font-bold">chrome://extensions</code>
            </p>
          </div>

          <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
              3
            </div>
            <div className="font-bold text-slate-800">Developer Mode ऑन करें</div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              ऊपर दाएं कोने में <strong>"Developer mode"</strong> टॉगल स्विच को चालू (ON) करें।
            </p>
          </div>

          <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
              4
            </div>
            <div className="font-bold text-slate-800">Load Unpacked & लाइसेंस</div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              <strong>"Load unpacked"</strong> बटन दबाएं और वही फोल्डर चुनें। फिर एक्सटेंशन के पॉपअप में अपनी लाइसेंस की डालकर अनलॉक करें!
            </p>
          </div>
        </div>
      </div>

      {/* Code Inspector & Download Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {/* File Selector Tabs */}
          <div className="flex items-center gap-1">
            {[
              { id: 'manifest', label: 'manifest.json' },
              { id: 'popupHtml', label: 'popup.html' },
              { id: 'popupJs', label: 'popup.js (लाइसेंस लॉजिक)' },
              { id: 'contentJs', label: 'content.js (ऑटो-फिलर)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFile(f.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  activeFile === f.id
                    ? 'bg-white text-purple-700 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Download & Copy Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(activeFile, getCodeContent())}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-white text-xs font-bold text-slate-700 transition-all bg-white"
            >
              {copiedFile === activeFile ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>कॉपी हो गया!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>कोड कॉपी करें</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadAllFiles}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-md transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>एक्सटेंशन की सभी 4 फाइलें डाउनलोड करें (.JSON, .JS, .HTML)</span>
            </button>
          </div>
        </div>

        {/* Code Content Block */}
        <div className="p-4 bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto max-h-96">
          <pre className="leading-relaxed">{getCodeContent()}</pre>
        </div>
      </div>
    </div>
  );
};
