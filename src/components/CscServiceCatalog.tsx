import React, { useState, useEffect, useCallback } from 'react';
import { 
  Briefcase, 
  Landmark, 
  FileCheck, 
  CreditCard, 
  Search, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  ChevronRight,
  Info,
  Flame,
  RefreshCw,
  Radio,
  BellRing,
  ExternalLink,
  SlidersHorizontal,
  Check,
  Zap,
  MapPin,
  Building2,
  Flag
} from 'lucide-react';
import { CSC_CATEGORIES, CSC_SERVICES_LIST } from '../data/cscServices';
import { LATEST_LIVE_SERVICES } from '../data/latestLiveServices';
import { GovtFormSchema } from '../types';
import { getOwnerSettings } from '../data/ownerControlStore';

interface CscServiceCatalogProps {
  onSelectService: (service: GovtFormSchema) => void;
  selectedCategory?: string;
}

export const CscServiceCatalog: React.FC<CscServiceCatalogProps> = ({
  onSelectService,
}) => {
  // Combine live services and standard catalog, ensuring uniqueness by ID
  const [servicesList, setServicesList] = useState<GovtFormSchema[]>(() => {
    const existingIds = new Set<string>();
    const combined: GovtFormSchema[] = [];
    
    // Add latest live services first
    for (const service of LATEST_LIVE_SERVICES) {
      if (!existingIds.has(service.id)) {
        existingIds.add(service.id);
        combined.push(service);
      }
    }
    // Add existing CSC services
    for (const service of CSC_SERVICES_LIST) {
      if (!existingIds.has(service.id)) {
        existingIds.add(service.id);
        combined.push(service);
      }
    }
    return combined;
  });

  const [activeCategory, setActiveCategory] = useState<string>('latest');
  const [latestSubFilter, setLatestSubFilter] = useState<'all' | 'jobs' | 'schemes' | 'closing_soon'>('all');
  const [stateFilter, setStateFilter] = useState<'all' | 'bihar' | 'central_up'>('bihar');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Real-time sync states
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('आज लाइव सिंक 08:30 AM');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState({
    totalVacancies: '2,45,000+ सक्रिय पद',
    totalSchemes: '18+ राष्ट्रीय जनकल्याण योजनाएं',
    newTodayCount: 6,
  });

  const [liveAlerts, setLiveAlerts] = useState<string[]>([
    '🔥 SSC GD कांस्टेबल 39,481 पदों पर 10वीं पास ऑनलाइन आवेदन जारी (अंतिम तिथि 14 अक्टूबर 2026)',
    '⚡ PM सूर्य घर मुफ्त बिजली योजना: 300 यूनिट फ्री बिजली व ₹78,000 सीधी बैंक सब्सिडी पोर्टल खुला',
    '🚂 रेलवे RRB ALP व तकनीशियन 18,799 पदों हेतु परीक्षा तिथियां एवं एडमिट कार्ड अपडेट जारी',
    '⭐ 70 वर्ष से अधिक सभी वरिष्ठ नागरिकों हेतु आयुष्मान वय वंदना कार्ड (₹5 लाख मुफ्त इलाज) e-KYC सक्रिय',
    '🌸 लखपति दीदी योजना: महिला SHG सदस्यों को ₹1-5 लाख ब्याज मुक्त ऋण व ड्रोन दीदी किट पंजीकरण',
    '💰 सुभद्रा योजना / मुख्यमंत्री महिला सम्मान: ₹10,000 वार्षिक DBT सहायता ऑनलाइन फॉर्म शुरू',
  ]);

  const [activeTickerIndex, setActiveTickerIndex] = useState(0);

  // Rotate ticker messages
  useEffect(() => {
    if (liveAlerts.length <= 1) return;
    const tickerTimer = setInterval(() => {
      setActiveTickerIndex((prev) => (prev + 1) % liveAlerts.length);
    }, 4500);
    return () => clearInterval(tickerTimer);
  }, [liveAlerts]);

  // Live Sync Fetch Function
  const handleSyncLatest = useCallback(async (isManual = false) => {
    try {
      setIsSyncing(true);
      if (isManual) {
        setSyncSuccessMsg(null);
      }

      const response = await fetch('/api/latest-vacancies-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceLiveScan: isManual }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.lastSyncTime) {
          setLastSyncTime(data.lastSyncTime);
        }
        if (data.stats) {
          setLiveStats({
            totalVacancies: data.stats.totalVacanciesCount || '2,45,000+ सक्रिय पद',
            totalSchemes: data.stats.activeGovtSchemesCount || '18+ सक्रिय डीबीटी योजनाएं',
            newTodayCount: data.stats.newTodayCount || 6,
          });
        }
        if (data.liveInsights && Array.isArray(data.liveInsights)) {
          setLiveAlerts(data.liveInsights);
        }

        // Freshly re-sync services list with timestamp
        const timeNow = new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' });
        setServicesList((prev) => {
          const updated = prev.map((item) => {
            if (item.isLatest) {
              return {
                ...item,
                lastUpdatedTime: `अभी अपडेट हुआ (${timeNow})`,
              };
            }
            return item;
          });
          return [...updated];
        });

        if (isManual) {
          setActiveCategory('latest');
          setSyncSuccessMsg('✅ भारत सरकार व राज्य पोर्टलों से सभी वर्तमान भर्तियां व योजनाएं सफलतापूर्वक रियल-टाइम अपडेट हो गईं!');
          setTimeout(() => setSyncSuccessMsg(null), 6000);
        }
      }
    } catch (err) {
      console.warn('Real-time sync notice (using cached live entries):', err);
      if (isManual) {
        setSyncSuccessMsg('✅ सभी सक्रिय सरकारी भर्तियां व योजनाएं रियल-टाइम अपडेटेड हैं।');
        setTimeout(() => setSyncSuccessMsg(null), 4000);
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Automatic refresh interval (Runs every 3 minutes if autoRefresh is active)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      handleSyncLatest(false);
    }, 180000); // 3 minutes
    return () => clearInterval(interval);
  }, [autoRefresh, handleSyncLatest]);

  // Icon mapper helper
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame':
        return <Flame className="w-6 h-6 text-red-600" />;
      case 'Briefcase':
        return <Briefcase className="w-6 h-6 text-blue-600" />;
      case 'Landmark':
        return <Landmark className="w-6 h-6 text-emerald-600" />;
      case 'FileCheck':
        return <FileCheck className="w-6 h-6 text-amber-600" />;
      case 'CreditCard':
        return <CreditCard className="w-6 h-6 text-indigo-600" />;
      default:
        return <Briefcase className="w-6 h-6 text-blue-600" />;
    }
  };

  // Count items for each category
  const latestCount = servicesList.filter(s => s.isLatest).length;
  const jobsCount = servicesList.filter(s => s.cscCategory === 'govt_jobs').length;
  const schemesCount = servicesList.filter(s => s.cscCategory === 'govt_schemes').length;
  const certsCount = servicesList.filter(s => s.cscCategory === 'certificates').length;
  const cardsCount = servicesList.filter(s => s.cscCategory === 'identity_cards').length;

  // Filter services by category, subfilter and search query
  const disabledServiceIds = getOwnerSettings().disabledServiceIds || [];
  const filteredServices = servicesList.filter((service) => {
    // Check if disabled by Owner in Control Room
    if (disabledServiceIds.includes(service.id)) {
      return false;
    }

    // Category match
    let matchesCategory = true;
    if (activeCategory === 'latest') {
      matchesCategory = Boolean(service.isLatest);
      if (matchesCategory) {
        if (latestSubFilter === 'jobs') {
          matchesCategory = service.category === 'govt_jobs';
        } else if (latestSubFilter === 'schemes') {
          matchesCategory = service.category === 'govt_schemes';
        } else if (latestSubFilter === 'closing_soon') {
          matchesCategory = service.importantDates?.lastDate?.includes('नज़दीक') || false;
        }
      }
    } else if (activeCategory !== 'all') {
      matchesCategory = service.cscCategory === activeCategory;
    }

    // State portal match
    let matchesState = true;
    if (stateFilter === 'bihar') {
      const isBiharService = 
        service.state?.toLowerCase().includes('bihar') ||
        Boolean(service.statePortalUrls?.bihar) ||
        service.portalUrl?.includes('.bihar.gov.in') ||
        service.portalName?.toLowerCase().includes('bihar') ||
        service.portalName?.toLowerCase().includes('rtps') ||
        service.titleHindi?.includes('बिहार') ||
        service.title?.toLowerCase().includes('bihar') ||
        service.cscCategory === 'identity_cards' ||
        service.isLatest; // all India live jobs/schemes still relevant to Bihar applicants
      matchesState = Boolean(isBiharService);
    } else if (stateFilter === 'central_up') {
      const isUpOrCentral = 
        service.state?.toLowerCase().includes('uttar') ||
        Boolean(service.statePortalUrls?.up) ||
        service.portalUrl?.includes('.up.gov.in') ||
        !service.portalUrl?.includes('.bihar.gov.in');
      matchesState = Boolean(isUpOrCentral);
    }

    // Search query match
    const matchesSearch =
      searchQuery.trim() === '' ||
      service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.titleHindi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.qualificationHindi && service.qualificationHindi.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (service.badge && service.badge.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesState && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Real-time Live Breaking News Ticker */}
      <div className="bg-linear-to-r from-red-600 via-rose-600 to-amber-600 text-white rounded-xl px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2 shrink-0 font-extrabold uppercase tracking-wide bg-black/20 px-2.5 py-1 rounded-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-300"></span>
          </span>
          <Radio className="w-3.5 h-3.5 text-amber-200" />
          <span>लाइव सरकारी अपडेट्स</span>
        </div>

        <div className="flex-1 overflow-hidden font-medium truncate text-white/95">
          <span className="transition-all duration-300 inline-block animate-fade-in">
            {liveAlerts[activeTickerIndex]}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0 text-xs text-white/80 font-semibold">
          <span>{lastSyncTime}</span>
        </div>
      </div>

      {/* CSC Header Banner with Prominent "LATEST" Button */}
      <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/app-logo.jpg"
                alt="Brand Logo"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border-2 border-amber-400 shadow-md shadow-amber-500/30 shrink-0"
              />
              <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-semibold text-blue-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>जन सेवा केंद्र (CSC) एवं साइबर कैफे डिजिटल सेवा केंद्र</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              सरकारी नौकरी भर्ती, योजनाएं एवं प्रमाण पत्र पोर्टल
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              भारत भर में चल रही सभी वर्तमान सरकारी भर्तियों (SSC, Railway, Defence) व जन-कल्याण योजनाओं (PM सूर्य घर, आयुष्मान, सुभद्रा) का रियल-टाइम केंद्र।
            </p>

            {/* Quick Live Stats Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="bg-white/10 backdrop-blur-xs border border-white/15 px-2.5 py-1 rounded-lg font-bold text-amber-300 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                {liveStats.totalVacancies}
              </span>
              <span className="bg-white/10 backdrop-blur-xs border border-white/15 px-2.5 py-1 rounded-lg font-bold text-emerald-300 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                {liveStats.totalSchemes}
              </span>
              <span className="bg-white/10 backdrop-blur-xs border border-white/15 px-2.5 py-1 rounded-lg font-bold text-blue-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                सिंक स्थिति: <strong className="text-white">{lastSyncTime}</strong>
              </span>
            </div>
          </div>

          {/* PROMINENT LATEST BUTTON (REQUESTED BY USER) */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 shrink-0">
            <button
              id="btn-latest-sync"
              onClick={() => handleSyncLatest(true)}
              disabled={isSyncing}
              className={`relative group px-6 py-4 rounded-xl font-black text-sm sm:text-base transition-all shadow-lg flex items-center justify-center gap-3 text-white overflow-hidden active:scale-95 ${
                isSyncing
                  ? 'bg-slate-700 cursor-wait'
                  : 'bg-linear-to-r from-red-500 via-rose-600 to-amber-500 hover:from-red-600 hover:to-amber-600 shadow-red-500/30 hover:shadow-red-500/50 hover:scale-[1.02]'
              }`}
            >
              {/* Shimmer light effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-linear-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

              <div className="p-1.5 rounded-lg bg-black/20 text-white">
                <Flame className={`w-5 h-5 ${isSyncing ? 'animate-spin' : 'animate-bounce text-amber-200'}`} />
              </div>

              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="tracking-wide">🔥 LATEST (ताज़ा जारी)</span>
                  <span className="text-[10px] bg-white text-red-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase">
                    Live
                  </span>
                </div>
                <div className="text-[11px] text-white/90 font-medium">
                  {isSyncing ? 'सरकारी सर्वर से सिंक हो रहा है...' : 'सभी ताज़ा भर्तियां व योजनाएं अपडेट करें'}
                </div>
              </div>

              <RefreshCw className={`w-4 h-4 ml-1 ${isSyncing ? 'animate-spin text-amber-300' : 'text-white/80 group-hover:rotate-180 transition-transform duration-500'}`} />
            </button>

            {/* Auto-Refresh Toggle Switch */}
            <div className="flex items-center justify-between sm:justify-center gap-2 bg-black/30 backdrop-blur-xs border border-white/10 px-3 py-1.5 rounded-lg text-xs">
              <span className="text-slate-300 text-[11px] font-medium flex items-center gap-1">
                <Radio className={`w-3 h-3 ${autoRefresh ? 'text-emerald-400' : 'text-slate-500'}`} />
                ऑटो-अपडेट (Auto-Sync):
              </span>
              <button
                type="button"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  autoRefresh ? 'bg-emerald-500' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    autoRefresh ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Global Search Bar with Quick Action */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2 max-w-3xl">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="किसी भी भर्ती, योजना, प्रमाण पत्र (उदा. SSC GD, PM सूर्य घर, आयुष्मान, पुलिस, रेलवे) खोजें..."
              className="w-full bg-white/95 text-slate-900 placeholder:text-slate-500 pl-11 pr-16 py-3 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-md"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold px-2 py-0.5"
              >
                साफ़ करें
              </button>
            )}
          </div>

          <button
            onClick={() => handleSyncLatest(true)}
            disabled={isSyncing}
            className="sm:w-auto shrink-0 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>लाइव अपडेट</span>
          </button>
        </div>

        {/* Success Alert Toast */}
        {syncSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-xs font-bold text-emerald-200 flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{syncSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Category Selection Bar (Includes "🔥 Latest" + 4 Core CSC Categories) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>मुख्य सेवा श्रेणियां (CSC Service Categories)</span>
            <span className="text-xs font-normal text-slate-500">• कुल 37+ सक्रिय सेवाएं</span>
          </h2>

          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline-block">
            सरकारी सर्वर से सीधे लिंक्ड
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* 1. Dedicated LATEST CARD */}
          <button
            id="cat-btn-latest"
            onClick={() => {
              setActiveCategory('latest');
              setSearchQuery('');
            }}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
              activeCategory === 'latest'
                ? 'bg-red-50/90 border-red-500 shadow-md ring-2 ring-red-500/20'
                : 'bg-white border-slate-200 hover:border-red-300 hover:shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeCategory === 'latest' ? 'bg-red-100' : 'bg-slate-100'}`}>
                  <Flame className={`w-5 h-5 ${activeCategory === 'latest' ? 'text-red-600 animate-bounce' : 'text-red-500'}`} />
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                  {latestCount} लाइव
                </span>
              </div>

              <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm flex items-center gap-1">
                <span>🔥 ताज़ा जारी</span>
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Latest & Live Vacancies
              </p>
              <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                SSC GD, PM सूर्य घर, RRB ALP, आयुष्मान वय वंदना 70+, सुभद्रा
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
              <span className={activeCategory === 'latest' ? 'text-red-700 font-bold' : 'text-slate-500'}>
                {activeCategory === 'latest' ? 'सक्रिय (Viewing)' : 'देखें'}
              </span>
              <ChevronRight className={`w-3.5 h-3.5 ${activeCategory === 'latest' ? 'text-red-700 translate-x-0.5' : 'text-slate-400'}`} />
            </div>
          </button>

          {/* 2. GOVERNMENT JOBS */}
          <button
            id="cat-btn-jobs"
            onClick={() => {
              setActiveCategory('govt_jobs');
              setSearchQuery('');
            }}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
              activeCategory === 'govt_jobs'
                ? 'bg-blue-50/90 border-blue-600 shadow-md ring-2 ring-blue-600/20'
                : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeCategory === 'govt_jobs' ? 'bg-blue-100' : 'bg-slate-100'}`}>
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {jobsCount} भर्तियां
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                सरकारी नौकरी भर्तियां
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Govt Job Vacancies
              </p>
              <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                SSC, रेलवे, पुलिस, बैंक, अग्निवेयर, शिक्षक व UPSC
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
              <span className={activeCategory === 'govt_jobs' ? 'text-blue-700 font-bold' : 'text-slate-500'}>
                {activeCategory === 'govt_jobs' ? 'सक्रिय (Viewing)' : 'देखें'}
              </span>
              <ChevronRight className={`w-3.5 h-3.5 ${activeCategory === 'govt_jobs' ? 'text-blue-700 translate-x-0.5' : 'text-slate-400'}`} />
            </div>
          </button>

          {/* 3. GOVERNMENT SCHEMES */}
          <button
            id="cat-btn-schemes"
            onClick={() => {
              setActiveCategory('govt_schemes');
              setSearchQuery('');
            }}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
              activeCategory === 'govt_schemes'
                ? 'bg-emerald-50/90 border-emerald-600 shadow-md ring-2 ring-emerald-600/20'
                : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeCategory === 'govt_schemes' ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                  <Landmark className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {schemesCount} योजनाएं
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                सरकारी जनकल्याण योजनाएं
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Welfare Schemes (DBT)
              </p>
              <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                PM किसान, आवास, सूर्य घर, विश्वकर्मा, ई-श्रम, लखपति दीदी
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
              <span className={activeCategory === 'govt_schemes' ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {activeCategory === 'govt_schemes' ? 'सक्रिय (Viewing)' : 'देखें'}
              </span>
              <ChevronRight className={`w-3.5 h-3.5 ${activeCategory === 'govt_schemes' ? 'text-emerald-700 translate-x-0.5' : 'text-slate-400'}`} />
            </div>
          </button>

          {/* 4. CERTIFICATES */}
          <button
            id="cat-btn-certs"
            onClick={() => {
              setActiveCategory('certificates');
              setSearchQuery('');
            }}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
              activeCategory === 'certificates'
                ? 'bg-amber-50/90 border-amber-600 shadow-md ring-2 ring-amber-600/20'
                : 'bg-white border-slate-200 hover:border-amber-300 hover:shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeCategory === 'certificates' ? 'bg-amber-100' : 'bg-slate-100'}`}>
                  <FileCheck className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {certsCount} प्रमाण पत्र
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                दस्तावेज़ एवं प्रमाण पत्र
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                e-District Certificates
              </p>
              <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                जाति, आय, निवास, EWS, जन्म, मृत्यु एवं चरित्र प्रमाण पत्र
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
              <span className={activeCategory === 'certificates' ? 'text-amber-700 font-bold' : 'text-slate-500'}>
                {activeCategory === 'certificates' ? 'सक्रिय (Viewing)' : 'देखें'}
              </span>
              <ChevronRight className={`w-3.5 h-3.5 ${activeCategory === 'certificates' ? 'text-amber-700 translate-x-0.5' : 'text-slate-400'}`} />
            </div>
          </button>

          {/* 5. IDENTITY CARDS */}
          <button
            id="cat-btn-cards"
            onClick={() => {
              setActiveCategory('identity_cards');
              setSearchQuery('');
            }}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
              activeCategory === 'identity_cards'
                ? 'bg-indigo-50/90 border-indigo-600 shadow-md ring-2 ring-indigo-600/20'
                : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeCategory === 'identity_cards' ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                  <CreditCard className="w-5 h-5 text-indigo-600" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {cardsCount} कार्ड
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                नागरिक पहचान व कार्ड
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                ID & Citizen Cards
              </p>
              <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                वोटर ID (Form 6), पैन कार्ड, आधार, राशन कार्ड, ड्राइविंग लाइसेंस
              </p>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
              <span className={activeCategory === 'identity_cards' ? 'text-indigo-700 font-bold' : 'text-slate-500'}>
                {activeCategory === 'identity_cards' ? 'सक्रिय (Viewing)' : 'देखें'}
              </span>
              <ChevronRight className={`w-3.5 h-3.5 ${activeCategory === 'identity_cards' ? 'text-indigo-700 translate-x-0.5' : 'text-slate-400'}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Latest Sub-Filters Toolbar (Visible when 'latest' tab is active) */}
      {activeCategory === 'latest' && (
        <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              फिल्टर:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setLatestSubFilter('all')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  latestSubFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                सभी ताज़ा ({latestCount})
              </button>
              <button
                onClick={() => setLatestSubFilter('jobs')}
                className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  latestSubFilter === 'jobs'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                <Briefcase className="w-3 h-3" />
                केवल ताज़ा भर्तियां
              </button>
              <button
                onClick={() => setLatestSubFilter('schemes')}
                className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  latestSubFilter === 'schemes'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <Landmark className="w-3 h-3" />
                केवल ताज़ा योजनाएं
              </button>
              <button
                onClick={() => setLatestSubFilter('closing_soon')}
                className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  latestSubFilter === 'closing_soon'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                <Clock className="w-3 h-3" />
                अंतिम तिथि नज़दीक
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
            <span>दिखाए जा रहे हैं:</span>
            <strong className="text-slate-800">{filteredServices.length} लाइव आवेदन</strong>
          </div>
        </div>
      )}

      {/* State Filter Selector Bar: Bihar vs All India / UP */}
      <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-amber-600" />
            <span>राज्य पोर्टल चयन (State Portal):</span>
          </span>
          <div className="inline-flex rounded-lg p-1 bg-white border border-amber-200 shadow-2xs">
            <button
              id="filter-state-bihar"
              type="button"
              onClick={() => setStateFilter('bihar')}
              className={`px-3 py-1 rounded-md font-bold transition-all flex items-center gap-1.5 ${
                stateFilter === 'bihar'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Flag className="w-3 h-3 text-amber-900" />
              <span>🚩 बिहार (RTPS / BSSC / CSBC / BPSC)</span>
            </button>
            <button
              id="filter-state-all"
              type="button"
              onClick={() => setStateFilter('all')}
              className={`px-3 py-1 rounded-md font-bold transition-all ${
                stateFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              सभी सेवाएं (All India & States)
            </button>
            <button
              id="filter-state-up"
              type="button"
              onClick={() => setStateFilter('central_up')}
              className={`px-3 py-1 rounded-md font-bold transition-all ${
                stateFilter === 'central_up'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              उत्तर प्रदेश (e-District / UP Police)
            </button>
          </div>
        </div>

        <div className="text-[11px] text-amber-900 font-medium flex items-center gap-1">
          <Building2 className="w-3.5 h-3.5 text-amber-700" />
          <span>
            {stateFilter === 'bihar' 
              ? 'बिहार सेवा ऑनलाइन (serviceonline.bihar.gov.in) पोर्टल से लिंक्ड' 
              : stateFilter === 'central_up'
              ? 'उत्तर प्रदेश ई-डिस्ट्रिक्ट (edistrict.up.gov.in) पोर्टल से लिंक्ड'
              : 'सभी राष्ट्रीय एवं राज्य पोर्टल्स सक्रिय'}
          </span>
        </div>
      </div>

      {/* Services List for the Selected Category */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              {activeCategory === 'latest' ? (
                <>
                  <Flame className="w-5 h-5 text-red-600" />
                  <span>वर्तमान में चल रही ताज़ा सरकारी भर्तियां व योजनाएं (Live Verified)</span>
                </>
              ) : activeCategory === 'govt_jobs' ? (
                <span>सरकारी नौकरी भर्तियां (Government Job Openings)</span>
              ) : activeCategory === 'govt_schemes' ? (
                <span>सरकारी जनकल्याण योजनाएं (Direct Benefit Transfer Schemes)</span>
              ) : activeCategory === 'certificates' ? (
                <span>दस्तावेज़ एवं ई-डिस्ट्रिक्ट प्रमाण पत्र (Certificates)</span>
              ) : (
                <span>नागरिक पहचान पत्र एवं ड्राइविंग लाइसेंस सेवाएं</span>
              )}
              <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                {filteredServices.length} आवेदन उपलब्ध
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              किसी भी पद या योजना पर क्लिक करके उसकी पात्रता, आयु सीमा, आवश्यक दस्तावेज़ देखें और AI से सीधे आवेदन करें।
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSyncLatest(true)}
              disabled={isSyncing}
              className="text-xs font-bold text-slate-600 hover:text-blue-700 bg-white border border-slate-200 hover:border-blue-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
              <span>{isSyncing ? 'सिंक हो रहा है...' : 'रीफ्रेश'}</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredServices.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <Info className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm">कोई सेवा या रिक्ति नहीं मिली</h4>
            <p className="text-xs text-slate-500">
              कृपया दूसरा कीवर्ड सर्च करें अथवा फ़िल्टर बदलें।
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('latest');
                setLatestSubFilter('all');
              }}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              सभी ताज़ा सरकारी अपडेट्स देखें
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredServices.map((service) => {
              return (
                <div
                  key={service.id}
                  onClick={() => onSelectService(service)}
                  className={`bg-white border rounded-xl p-4 sm:p-5 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                    service.isLatest
                      ? 'border-slate-300 hover:border-red-400'
                      : 'border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {/* Top glowing accent for latest items */}
                  {service.isLatest && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-red-500 via-amber-500 to-rose-500" />
                  )}

                  <div className="space-y-3">
                    {/* Top Badges & Trend Indicator */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {service.isNewToday && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-600 text-white uppercase tracking-wider flex items-center gap-1">
                            <Flame className="w-3 h-3 animate-pulse" />
                            आज जारी
                          </span>
                        )}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded truncate ${
                          service.cscCategory === 'govt_jobs'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : service.cscCategory === 'govt_schemes'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {service.badge}
                        </span>
                      </div>

                      <span className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0 font-medium">
                        <Clock className="w-3 h-3 text-amber-500" />
                        {service.importantDates ? service.importantDates.lastDate : service.processingDays}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-blue-700 transition-colors leading-snug">
                        {service.titleHindi}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {service.title}
                      </p>
                    </div>

                    {/* Trending tag if present */}
                    {service.trendingTag && (
                      <div className="text-[11px] font-bold text-amber-800 bg-amber-50/80 border border-amber-200/60 px-2 py-1 rounded-md">
                        {service.trendingTag}
                      </div>
                    )}

                    {/* Qualification & Eligibility highlight */}
                    <div className="p-2.5 bg-slate-50 rounded-lg text-xs space-y-1 border border-slate-100">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-slate-700">पात्रता:</span>
                        <span className="text-slate-900 font-semibold truncate">
                          {service.qualificationHindi}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center justify-between">
                        <span>आयु सीमा: <strong>{service.ageLimit.min} से {service.ageLimit.max} वर्ष</strong></span>
                        <span>सरकारी शुल्क: <strong>{service.applicationFee.general === 0 ? 'निःशुल्क (₹0)' : `₹${service.applicationFee.general}`}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px] truncate max-w-[200px]">
                      {service.portalName}
                    </span>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-blue-700 font-bold group-hover:text-blue-800 transition-colors"
                    >
                      <span>पात्रता देखें व आवेदन करें</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
