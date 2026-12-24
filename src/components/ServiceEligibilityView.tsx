import React from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Building2, 
  ExternalLink, 
  FileText, 
  ShieldCheck, 
  BadgeHelp,
  Gift,
  AlertCircle
} from 'lucide-react';
import { GovtFormSchema } from '../types';

interface ServiceEligibilityViewProps {
  service: GovtFormSchema;
  onBack: () => void;
  onProceedToUpload: () => void;
}

export const ServiceEligibilityView: React.FC<ServiceEligibilityViewProps> = ({
  service,
  onBack,
  onProceedToUpload,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>मुख्य सेवाओं की सूची पर वापस जाएं</span>
        </button>

        <span className="text-xs text-blue-700 bg-blue-50 font-bold px-2.5 py-1 rounded-full border border-blue-100">
          चरण 2: पात्रता एवं विवरण (Eligibility & Overview)
        </span>
      </div>

      {/* Main Service Card Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-blue-600 text-white uppercase tracking-wider">
                {service.badge}
              </span>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                {service.portalName}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {service.titleHindi}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              {service.title}
            </p>
          </div>

          <div className="sm:text-right shrink-0 space-y-2">
            {service.statePortalUrls ? (
              <div className="flex flex-col sm:items-end gap-1.5">
                {service.statePortalUrls.bihar && (
                  <a
                    href={service.statePortalUrls.bihar.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 px-3 py-1.5 rounded-lg border border-amber-300 shadow-xs transition-all"
                  >
                    <span>🚩 बिहार RTPS पोर्टल</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {service.statePortalUrls.up && (
                  <a
                    href={service.statePortalUrls.up.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-all"
                  >
                    <span>UP e-District पोर्टल</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ) : (
              <a
                href={service.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-all"
              >
                <span>सरकारी पोर्टल पर जाएं</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <div className="text-[11px] text-slate-400 mt-1">
              विभाग: {service.department}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-3">
          {service.description}
        </p>
      </div>

      {/* Grid: Eligibility & Qualification + Key Dates & Fees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Detailed Eligibility & Benefits */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Qualification Box */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base border-b border-slate-100 pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3>शैक्षणिक योग्यता एवं मुख्य पात्रता (Eligibility Criteria)</h3>
            </div>

            <div className="p-3.5 bg-emerald-50/60 border border-emerald-100 rounded-xl space-y-1">
              <div className="text-xs font-bold text-emerald-900">
                अनिवार्य योग्यता (Prescribed Qualification):
              </div>
              <div className="text-xs sm:text-sm font-semibold text-emerald-800 leading-relaxed">
                {service.qualificationHindi}
              </div>
              <div className="text-[11px] text-emerald-700 font-normal">
                {service.qualification}
              </div>
            </div>

            {/* Eligibility Rules Checklist */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-800">
                विस्तृत नियम एवं पात्रता शर्तें:
              </div>
              <ul className="space-y-2">
                {service.eligibilityBullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Age Limit & Relaxations */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base border-b border-slate-100 pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <h3>आयु सीमा एवं छूट (Age Limit & Relaxations)</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
                <div className="text-[10px] text-slate-500 font-bold">न्यूनतम आयु</div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {service.ageLimit.min} वर्ष
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
                <div className="text-[10px] text-slate-500 font-bold">अधिकतम आयु</div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {service.ageLimit.max} वर्ष
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
                <div className="text-[10px] text-slate-500 font-bold">OBC छूट</div>
                <div className="text-lg font-black text-blue-700 mt-0.5">
                  +{service.ageLimit.relaxation.obc} वर्ष
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
                <div className="text-[10px] text-slate-500 font-bold">SC / ST छूट</div>
                <div className="text-lg font-black text-purple-700 mt-0.5">
                  +{service.ageLimit.relaxation.scSt} वर्ष
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              * आयु गणना की निर्णायक तिथि (Cut-off Date): <strong className="text-slate-800">{service.ageLimit.cutoffDate}</strong>
            </p>
          </div>

          {/* Service Benefits / Salary / Assistance */}
          {service.serviceBenefits && service.serviceBenefits.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base border-b border-slate-100 pb-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Gift className="w-4 h-4" />
                </div>
                <h3>योजना / पद के मुख्य लाभ व वित्तीय सहायता (Key Benefits)</h3>
              </div>

              <div className="space-y-2">
                {service.serviceBenefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 bg-amber-50/50 border border-amber-100/70 rounded-xl text-xs text-amber-950">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Required Documents + Dates & Fee + Proceed CTA */}
        <div className="space-y-6">
          {/* Required Documents Checklist */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm border-b border-slate-100 pb-2.5">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <h3>आवश्यक दस्तावेज़ (Required Documents)</h3>
            </div>

            <p className="text-[11px] text-slate-500">
              अगले कदम पर AI स्कैनर द्वारा इन दस्तावेज़ों से डेटा स्वतः पढ़ लिया जाएगा:
            </p>

            <ul className="space-y-2">
              {service.documentsNeededList.map((doc, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Dates & Application Fee */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm border-b border-slate-100 pb-2.5">
              <Calendar className="w-4 h-4 text-slate-700" />
              <h3>महत्वपूर्ण तिथियां व सरकारी शुल्क</h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">आवेदन शुरू:</span>
                <span className="font-bold text-slate-900">{service.importantDates.startDate}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">अंतिम तिथि:</span>
                <span className="font-bold text-red-600">{service.importantDates.lastDate}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">परीक्षा / निर्गमन:</span>
                <span className="font-bold text-slate-900">{service.importantDates.examDateOrTimeline}</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-600 mb-1.5">सरकारी आवेदन शुल्क:</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500">General / OBC</div>
                  <div className="font-bold text-slate-900">
                    {service.applicationFee.general === 0 ? 'निःशुल्क (₹0)' : `₹${service.applicationFee.general}`}
                  </div>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500">SC / ST / Female</div>
                  <div className="font-bold text-emerald-700">
                    {service.applicationFee.scSt === 0 ? 'निःशुल्क (₹0)' : `₹${service.applicationFee.scSt}`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTA Button */}
          <div className="p-5 bg-linear-to-b from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl space-y-3">
            <div className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>क्या आप इस पद/सेवा के लिए पात्र हैं?</span>
            </div>
            <p className="text-[11px] text-blue-800 leading-normal">
              अगले कदम पर अपने आवश्यक दस्तावेज़ (आधार, मार्कशीट, फोटो) अपलोड करें। हमारा AI बॉट फॉर्म को स्वतः भरेगा।
            </p>

            <button
              onClick={onProceedToUpload}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-xs flex items-center justify-center gap-2 transition-all"
            >
              <span>अगला कदम: दस्तावेज़ अपलोड करें</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
