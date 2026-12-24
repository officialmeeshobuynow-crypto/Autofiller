import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  UserCheck, 
  ArrowRight, 
  Trash2, 
  Download, 
  Calendar, 
  Phone, 
  MapPin, 
  FileText, 
  PlusCircle,
  GraduationCap
} from 'lucide-react';
import { CandidateProfile } from '../types';

interface ClientRecordsViewProps {
  savedProfiles: CandidateProfile[];
  onSelectProfile: (profile: CandidateProfile) => void;
  onDeleteProfile: (index: number) => void;
  onNewProfile: () => void;
}

export const ClientRecordsView: React.FC<ClientRecordsViewProps> = ({
  savedProfiles,
  onSelectProfile,
  onDeleteProfile,
  onNewProfile,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = savedProfiles.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      (p.candidateName || '').toLowerCase().includes(term) ||
      (p.candidateNameHindi || '').toLowerCase().includes(term) ||
      (p.mobileNumber || '').includes(term) ||
      (p.aadhaarNumber || '').includes(term)
    );
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>CSC ग्राहक रिकॉर्ड बुक (Client Directory)</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            सहेजे गए उम्मीदवार प्रोफाइल ({savedProfiles.length})
          </h2>
          <p className="text-xs text-slate-500">
            नियमित ग्राहकों के दस्तावेज़ डेटा को सुरक्षित रखें ताकि दोबारा फॉर्म भरते समय बार-बार स्कैन न करना पड़े।
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNewProfile}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>नया उम्मीदवार जोड़ें</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
        <input
          type="text"
          placeholder="उम्मीदवार के नाम, मोबाइल नंबर या आधार नंबर से खोजें..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
        />
      </div>

      {/* Profile Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((profile, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 shadow-xs transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                      {profile.photoBase64 ? (
                        <img
                          src={profile.photoBase64}
                          alt={profile.candidateName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserCheck className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-tight">
                        {profile.candidateName || 'उम्मीदवार'}
                      </h3>
                      {profile.candidateNameHindi && (
                        <div className="text-xs font-medium text-slate-500">
                          {profile.candidateNameHindi}
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          {profile.category || 'General'}
                        </span>
                        {profile.gender && (
                          <span className="text-[10px] font-medium text-slate-500">
                            {profile.gender}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteProfile(idx)}
                    title="रिकॉर्ड हटाएं"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{profile.mobileNumber ? `+91 ${profile.mobileNumber}` : '(मोबाइल नहीं)'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{profile.dob || '(जन्मतिथि नहीं)'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Aadhaar: {profile.aadhaarNumber ? `•••${profile.aadhaarNumber.slice(-4)}` : '(नहीं)'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{profile.education?.tenthBoard || '10th Record'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onSelectProfile(profile)}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-blue-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <span>यह प्रोफाइल लोड करें और फॉर्म भरें</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-800">
            {searchTerm ? 'खोज के अनुसार कोई उम्मीदवार नहीं मिला।' : 'अभी कोई ग्राहक रिकॉर्ड सहेजा नहीं गया है।'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            जब आप किसी उम्मीदवार का दस्तावेज़ स्कैन करके फॉर्म डेटा सत्यापित करेंगे, तो "ग्राहक प्रोफाइल सेव करें" बटन दबाकर उसे यहाँ सहेज सकते हैं।
          </p>
        </div>
      )}
    </div>
  );
};
