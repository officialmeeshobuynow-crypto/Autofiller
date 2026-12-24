import React, { useState } from 'react';
import { 
  Printer, 
  Send, 
  CheckCircle2, 
  ArrowLeft, 
  QrCode, 
  Barcode, 
  Download, 
  Share2, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  Check
} from 'lucide-react';
import { AcknowledgmentReceipt } from '../types';

interface AcknowledgmentReceiptViewProps {
  receipt: AcknowledgmentReceipt;
  onBackToForms: () => void;
}

export const AcknowledgmentReceiptView: React.FC<AcknowledgmentReceiptViewProps> = ({
  receipt,
  onBackToForms,
}) => {
  const [whatsappNumber, setWhatsappNumber] = useState<string>(receipt.whatsapp || receipt.mobile || '');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isDispatched, setIsDispatched] = useState<boolean>(false);

  // Structured WhatsApp Message
  const whatsappMessage = `*✅ आवेदन पावती रसीद (APPLICATION ACKNOWLEDGMENT)*
--------------------------------------------
📋 *आवेदन संख्या (Application No):* ${receipt.applicationNumber}
👤 *उम्मीदवार का नाम (Candidate):* ${receipt.candidateName}
👨‍👦 *पिता का नाम (Father's Name):* ${receipt.fatherName}
📝 *पद / प्रमाण पत्र (Post/Scheme):* ${receipt.formTitle}
🏛️ *विभाग (Department):* ${receipt.department}
📅 *जमा करने का दिनांक (Date):* ${receipt.submissionDate} ${receipt.submissionTime}
💰 *आवेदन शुल्क (Fee Status):* ${receipt.feeAmount === 0 ? '₹0 (निःशुल्क छूट - Exempted)' : '₹' + receipt.feeAmount + ' (Paid)'}
🔒 *सत्यापन स्थिति (Status):* Verified & Accepted
--------------------------------------------
_यह रसीद AutoForm AI द्वारा स्वतः तैयार करके आपके व्हाट्सएप पर प्रेषित की गई है। कृपया भविष्य के संदर्भ के लिए सुरक्षित रखें।_`;

  // Handle WhatsApp Link Redirection
  const handleSendToWhatsApp = () => {
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    const fullNumber = cleanNumber.length === 10 ? `91${cleanNumber}` : cleanNumber;
    const encodedText = encodeURIComponent(whatsappMessage);
    const url = `https://wa.me/${fullNumber}?text=${encodedText}`;

    setIsDispatched(true);
    window.open(url, '_blank');
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Top Action Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          onClick={onBackToForms}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>अन्य फॉर्म भरें (Back to Forms)</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>प्रिंट / PDF सेव करें</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Official Receipt on Left, WhatsApp Dispatcher on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Official Printable Receipt Card (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-300 p-6 shadow-md space-y-5 print:border-none print:shadow-none print:p-0">
          
          {/* Government Style Header */}
          <div className="text-center border-b-2 border-slate-900 pb-4 relative">
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-lg shadow-sm">
              🇮🇳
            </div>
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-tight text-slate-900">
              {receipt.department}
            </h2>
            <div className="text-xs font-bold text-blue-900 mt-0.5">
              ऑनलाइन आवेदन पावती रसीद (ONLINE ACKNOWLEDGMENT RECEIPT)
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              ई-डिस्ट्रिक्ट व राष्ट्रीय भर्ती पोर्टल समन्वित सेवा (Govt of India Portal)
            </div>
          </div>

          {/* Application Number & Barcode Strip */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">
                आवेदन संख्या (Application ID)
              </span>
              <span className="font-mono font-extrabold text-sm sm:text-base text-slate-900">
                {receipt.applicationNumber}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500 font-medium block flex items-center gap-1 justify-end">
                <Calendar className="w-3 h-3" /> {receipt.submissionDate}
              </span>
              <span className="text-[10px] text-slate-500 font-medium block flex items-center gap-1 justify-end">
                <Clock className="w-3 h-3" /> {receipt.submissionTime}
              </span>
            </div>
          </div>

          {/* Candidate Bio Details Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <div className="bg-slate-100 px-3 py-1.5 font-bold text-slate-800 border-b border-slate-200">
              1. आवेदक एवं आवेदन का विवरण (Candidate Particulars)
            </div>
            <div className="divide-y divide-slate-200 bg-white">
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">आवेदन किया गया पद/सेवा:</span>
                <span className="col-span-2 font-bold text-slate-900">{receipt.formTitle}</span>
              </div>
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">अभ्यर्थी का नाम:</span>
                <span className="col-span-2 font-bold text-slate-900">{receipt.candidateName}</span>
              </div>
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">पिता / पति का नाम:</span>
                <span className="col-span-2 font-semibold text-slate-800">{receipt.fatherName}</span>
              </div>
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">सामाजिक वर्ग (Category):</span>
                <span className="col-span-2 font-semibold text-slate-800">{receipt.category}</span>
              </div>
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">पंजीकृत मोबाइल:</span>
                <span className="col-span-2 font-mono text-slate-800">{receipt.mobile}</span>
              </div>
              <div className="grid grid-cols-3 p-2.5">
                <span className="text-slate-500 font-medium">आवेदन शुल्क स्थिति:</span>
                <span className="col-span-2 font-bold text-emerald-700">
                  {receipt.feeStatus === 'Exempted'
                    ? '₹0 (नियमानुसार शुल्क से पूर्ण छूट प्राप्त)'
                    : `₹${receipt.feeAmount} (सफलतापूर्वक जमा)`}
                </span>
              </div>
            </div>
          </div>

          {/* Verification Seal & Security QR Block */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-200">
            <div className="flex items-center gap-2">
              <div className="w-14 h-14 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center p-1">
                <QrCode className="w-10 h-10 text-slate-800" />
              </div>
              <div className="text-[11px]">
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> डिजिटल रूप से हस्ताक्षरित
                </span>
                <span className="text-slate-500 block">AI Verified & Processed</span>
                <span className="text-[10px] text-slate-400 font-mono">TXN: {receipt.transactionId}</span>
              </div>
            </div>

            <div className="text-right text-[11px] text-slate-500">
              <div className="font-bold text-slate-800">प्राधिकृत अधिकारी / सर्वर मोहर</div>
              <span className="text-[10px] text-slate-400">Computer Generated Slip</span>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: WhatsApp Dispatch Module */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Main WhatsApp Card */}
          <div className="bg-linear-to-br from-emerald-50 via-teal-50 to-white rounded-2xl border-2 border-emerald-300 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-emerald-950">
                  व्हाट्सएप पर रसीद भेजें (WhatsApp Dispatch)
                </h3>
                <p className="text-xs text-emerald-700">
                  सीधे उम्मीदवार के मोबाइल नंबर पर पावती रसीद संदेश भेजें
                </p>
              </div>
            </div>

            {/* Mobile Number Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                उम्मीदवार का व्हाट्सएप नंबर दर्ज करें
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-xs text-slate-500">
                  +91
                </span>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="10 अंक मोबाइल नंबर"
                  className="w-full pl-10 pr-3 py-2.5 bg-white border border-emerald-300 rounded-xl font-mono font-bold text-sm text-slate-900 focus:outline-emerald-600 shadow-xs"
                />
              </div>
            </div>

            {/* Message Preview Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600">व्हाट्सएप संदेश पूर्वावलोकन:</span>
                <button
                  onClick={handleCopyMessage}
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3" /> कॉपी हो गया!
                    </>
                  ) : (
                    <>कॉपी करें (Copy)</>
                  )}
                </button>
              </div>

              <div className="bg-white border border-emerald-200 rounded-xl p-3 font-mono text-[11px] text-slate-800 whitespace-pre-wrap shadow-inner max-h-48 overflow-y-auto leading-relaxed">
                {whatsappMessage}
              </div>
            </div>

            {/* One-Click WhatsApp Action Button */}
            <button
              id="btn-send-whatsapp"
              onClick={handleSendToWhatsApp}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/30 text-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span>व्हाट्सएप पर पावती रसीद भेजें (Send Now)</span>
            </button>

            {isDispatched && (
              <div className="p-2.5 bg-emerald-100 text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>व्हाट्सएप विंडो खुल गई है। पावती संदेश भेजने के लिए तैयार है!</span>
              </div>
            )}
          </div>

          {/* Quick Security & Cloud Sync Notice */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>सुरक्षित रिकॉर्ड एवं पावती सत्यापन</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              उक्त पावती रसीद आधिकारिक सर्वर पर रिकॉर्ड के रूप में सुरक्षित है। अभ्यर्थी किसी भी समय अपनी आवेदन संख्या <strong>{receipt.applicationNumber}</strong> से स्थिति जांच सकते हैं।
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
