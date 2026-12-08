import React, { useState, useMemo } from 'react';
import { CHAIR_PARTS_DATA } from '../data/chairParts';
import allGallery from '../data/allGalleryPhotos.json';
import { SPARE_CATEGORY_HINDI_MAP } from '../data/productDetailsHelper';
import { safeAssetUrl, speakHindi, stopSpeech, toHindiModelName } from '../utils/i18n';
import {
  Layers, Volume2, VolumeX, CheckCircle2, ChevronLeft, ChevronRight,
  Gamepad2, Wrench, Images, Search, Eye, EyeOff, X, Lightbulb, RotateCcw
} from 'lucide-react';

// Clean deterministic 4-option generator ensuring the right answer is always present
function getOptionsForPart(correctPart, allParts) {
  const others = allParts.filter(p => p.id !== correctPart.id);
  const idx = allParts.findIndex(p => p.id === correctPart.id);
  const picked = [
    others[idx % others.length],
    others[(idx + 3) % others.length],
    others[(idx + 6) % others.length],
  ];
  const combined = [correctPart, ...picked];
  // Rotate order based on idx so correct answer isn't always first
  const shift = idx % 4;
  return [...combined.slice(shift), ...combined.slice(0, shift)];
}

export default function PartsSection({ currentUser, onMarkPartLearned, initialPartId }) {
  const [selectedPartId, setSelectedPartId] = useState(initialPartId || CHAIR_PARTS_DATA[0].id);
  const [activeTab, setActiveTab] = useState('detail'); // 'detail' | 'gallery' | 'assembly' | 'game'
  const [showPinLabels, setShowPinLabels] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Gallery categories
  const spairCategories = Object.keys(allGallery).filter(cat => cat.startsWith('स्पेयर पार्ट:'));
  const [selectedCat, setSelectedCat] = useState(spairCategories[0] || '');
  const [gallerySearch, setGallerySearch] = useState('');
  const [selectedSparePhoto, setSelectedSparePhoto] = useState(null);

  // Assembly tap-to-build game state
  const assemblyOrder = ['part_1', 'part_2', 'part_3', 'part_4', 'part_5', 'part_6', 'part_7', 'part_8', 'part_9', 'part_10'];
  const [assembledIds, setAssembledIds] = useState([]);
  const [assemblyFeedback, setAssemblyFeedback] = useState(null);
  const [assemblyWrongCount, setAssemblyWrongCount] = useState(0);
  const [showAssemblyHint, setShowAssemblyHint] = useState(false);

  // Quiz Game state
  const [gameQuestionIdx, setGameQuestionIdx] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gameFeedback, setGameFeedback] = useState(null);

  const selectedPart = CHAIR_PARTS_DATA.find(p => p.id === selectedPartId) || CHAIR_PARTS_DATA[0];
  const currentIndex = CHAIR_PARTS_DATA.findIndex(p => p.id === selectedPartId);

  const handleSelectPart = (id) => {
    stopSpeech();
    setIsSpeaking(false);
    setSelectedPartId(id);
  };

  const handleReadAloud = (customText) => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
    } else {
      const text = customText || `${selectedPart.name}। आम नाम: ${selectedPart.spokenName}। यह क्या है: ${selectedPart.whatIsIt}। यह क्या काम करता है: ${selectedPart.whatItDoes}। ग्राहक को कैसे समझाएं: ${selectedPart.salesPitch}`;
      const ok = speakHindi(text, () => setIsSpeaking(false));
      if (ok) setIsSpeaking(true);
    }
  };

  const currentGalleryPhotos = (allGallery[selectedCat] || []).filter(item => {
    if (!gallerySearch.trim()) return true;
    return item.name.toLowerCase().includes(gallerySearch.toLowerCase());
  });

  // Assembly Tap Logic
  const handleAssemblyTap = (partId) => {
    const nextExpectedId = assemblyOrder[assembledIds.length];
    if (partId === nextExpectedId) {
      const nextList = [...assembledIds, partId];
      setAssembledIds(nextList);
      setAssemblyWrongCount(0);
      setShowAssemblyHint(false);
      setAssemblyFeedback({
        ok: true,
        msg: nextList.length === assemblyOrder.length
          ? 'बहुत बढ़िया! आपने पूरी कुर्सी सही क्रम में जोड़ दी!'
          : 'शाबाश! बिल्कुल सही जगह लगा दिया।'
      });
    } else {
      const nextWrong = assemblyWrongCount + 1;
      setAssemblyWrongCount(nextWrong);
      setAssemblyFeedback({
        ok: false,
        msg: 'थोड़ा और सोचिए, फिर से कोशिश कीजिए।'
      });
    }
  };

  // Quiz Game Options
  const currentQuizPart = CHAIR_PARTS_DATA[gameQuestionIdx];
  const quizOptions = useMemo(
    () => getOptionsForPart(currentQuizPart, CHAIR_PARTS_DATA),
    [currentQuizPart]
  );

  const handleGameOptionClick = (pickedPart) => {
    if (gameFeedback) return;
    const isRight = pickedPart.id === currentQuizPart.id;
    if (isRight) {
      setGameScore(s => s + 10);
      setGameFeedback({ ok: true, pickedId: pickedPart.id });
    } else {
      setGameFeedback({ ok: false, pickedId: pickedPart.id });
    }
  };

  const handleNextGameQuestion = () => {
    setGameFeedback(null);
    setGameQuestionIdx((gameQuestionIdx + 1) % CHAIR_PARTS_DATA.length);
  };

  const catInfo = SPARE_CATEGORY_HINDI_MAP[selectedCat] || {
    label: 'स्पेयर पार्ट्स',
    whatIsIt: 'यह सैलून फर्नीचर का एक मजबूत स्पेयर पार्ट है।',
    use: 'कुर्सी या सैलून उपकरण को सुचारु रूप से चलाने के लिए।',
    qualityCheck: 'मटीरियल और फिनिशिंग जांचें।',
    pitch: 'यह पार्ट उच्च गुणवत्ता का बना है।'
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header and Mode Selector */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
              सैलून कुर्सी मॉडल और स्पेयर पार्ट्स
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-0.5">
              कुर्सी के पार्ट्स, असेंबली और पहचान खेल
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              फोटो पर बने नंबरों को छूकर हर पार्ट का काम, मटीरियल और बेचने का तरीका सीखें।
            </p>
          </div>

          <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700">
            सीखे गए पार्ट्स: {currentUser.learnedParts?.length || 0} / {CHAIR_PARTS_DATA.length}
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('detail')}
            className={`btn-touch px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'detail'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" /> पूरा कुर्सी मॉडल (10 पार्ट्स)
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`btn-touch px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'bg-amber-600 text-white shadow'
                : 'bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700 hover:bg-amber-100'
            }`}
          >
            <Images className="w-4 h-4" /> सभी स्पेयर पार्ट्स (944 फ़ोटो)
          </button>
          <button
            onClick={() => setActiveTab('assembly')}
            className={`btn-touch px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'assembly'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            <Wrench className="w-4 h-4" /> कुर्सी कैसे बनती है?
          </button>
          <button
            onClick={() => setActiveTab('game')}
            className={`btn-touch px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'game'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> पार्ट पहचानो खेल
          </button>
        </div>
      </div>

      {/* TAB 1: FULL CHAIR WITH INTERACTIVE TAP POINTS + 10 CORE PARTS */}
      {activeTab === 'detail' && (
        <div className="space-y-6">
          {/* Full Chair Tap Map + Part Cards */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h2 className="font-extrabold text-slate-800 dark:text-white text-base">
                  पूरी कुर्सी का नक्शा (नंबर पर टैप करें)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  1 से 10 तक किसी भी नंबर को छूकर उस पार्ट की पूरी जानकारी नीचे देखें।
                </p>
              </div>
              <button
                onClick={() => setShowPinLabels(!showPinLabels)}
                className="btn-touch px-3.5 py-1.5 rounded-xl text-xs font-bold text-primary-700 dark:text-blue-200 bg-blue-50 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-700 flex items-center gap-1.5"
              >
                {showPinLabels ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showPinLabels ? 'नाम छुपाओ' : 'नाम दिखाओ'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Interactive Full Chair Photo with 10 Tap Points */}
              <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-center">
                <div className="relative w-full max-w-sm bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <img
                    src={safeAssetUrl('/images/products/RBC_-_280_BLACK.jpg')}
                    alt="सैलून कुर्सी का पूरा मॉडल"
                    className="w-full h-auto object-contain block"
                  />
                  {CHAIR_PARTS_DATA.map((part) => {
                    const isActive = part.id === selectedPartId;
                    return (
                      <button
                        key={part.id}
                        onClick={() => handleSelectPart(part.id)}
                        style={{ left: `${part.pinX}%`, top: `${part.pinY}%` }}
                        title={part.spokenName}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full font-black text-xs flex items-center justify-center shadow-lg border-2 transition transform ${
                          isActive
                            ? 'bg-amber-400 text-slate-950 border-white scale-125 z-20 ring-4 ring-amber-400/40'
                            : 'bg-primary-600/90 hover:bg-primary-700 text-white border-white z-10 hover:scale-110'
                        }`}
                      >
                        {part.partNum}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs font-bold text-primary-700 dark:text-blue-300 mt-3 text-center">
                  चुना गया पार्ट {selectedPart.partNum}: {showPinLabels ? selectedPart.spokenName : '(नाम छुपा हुआ है)'}
                </p>
              </div>

              {/* 10 Parts Grid Cards */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 xl:grid-cols-5 gap-2.5">
                {CHAIR_PARTS_DATA.map((part) => {
                  const isSelected = part.id === selectedPartId;
                  const isLearned = currentUser.learnedParts?.includes(part.id);

                  return (
                    <button
                      key={part.id}
                      onClick={() => handleSelectPart(part.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-primary-600 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-primary-500/20 shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-700'
                      }`}
                    >
                      <div className="aspect-square w-full rounded-lg bg-white overflow-hidden mb-2 border border-slate-100 flex items-center justify-center p-1">
                        <img
                          src={safeAssetUrl(part.photo)}
                          alt={part.name}
                          className="max-h-full max-w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-slate-700 dark:text-slate-200">
                            {part.partNum}
                          </span>
                          {isLearned && <span className="text-xs text-emerald-600 font-bold">✓</span>}
                        </div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate mt-1 leading-tight">
                          {showPinLabels ? part.spokenName : `पार्ट ${part.partNum}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Part 9-Point Detailed Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className="text-xs font-bold px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full">
                  पार्ट {selectedPart.partNum} / {CHAIR_PARTS_DATA.length}
                </span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {selectedPart.name}
                </h2>
                <p className="text-sm font-semibold text-primary-600 dark:text-blue-400">
                  आम बोलचाल का नाम: {selectedPart.spokenName}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleReadAloud()}
                  className={`btn-touch px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow ${
                    isSpeaking ? 'bg-red-500 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {isSpeaking ? 'आवाज़ रोकें' : 'सुनें'}
                </button>
                <button
                  onClick={() => onMarkPartLearned(selectedPart.id)}
                  className={`btn-touch px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow ${
                    currentUser.learnedParts?.includes(selectedPart.id)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {currentUser.learnedParts?.includes(selectedPart.id) ? 'सीखा हुआ ✓' : 'समझ आ गया'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center">
                <img
                  src={safeAssetUrl(selectedPart.photo)}
                  alt={selectedPart.name}
                  className="max-h-72 w-auto object-contain rounded-xl shadow-sm bg-white p-2"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-3 text-center">
                  असली स्पेयर पार्ट फ़ोटो
                </p>
              </div>

              <div className="md:col-span-2 space-y-3">
                <div className="p-3 bg-blue-50/70 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                  <h4 className="text-xs font-bold text-primary-700 dark:text-blue-300">1. यह क्या है?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.whatIsIt}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">2. यह क्या काम करता है?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.whatItDoes}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">3. यह किस चीज़ से बना है?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.material}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">4. कुर्सी में कहाँ लगा है और किससे जुड़ा है?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.position}</p>
                </div>
                <div className="p-3 bg-red-50/70 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
                  <h4 className="text-xs font-bold text-red-700 dark:text-red-300">5. इसके बिना क्या होगा?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.withoutThis}</p>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">6. ग्राहक को कैसे समझाएँ?</h4>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">"{selectedPart.salesPitch}"</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">7. देखभाल और वारंटी</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.careWarranty}</p>
                </div>
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                  <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300">8. क्या आप जानते हैं?</h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">{selectedPart.didYouKnow}</p>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-700">
              <button
                onClick={() => currentIndex > 0 && handleSelectPart(CHAIR_PARTS_DATA[currentIndex - 1].id)}
                disabled={currentIndex === 0}
                className="btn-touch px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" /> पिछला पार्ट
              </button>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {currentIndex + 1} / {CHAIR_PARTS_DATA.length}
              </span>
              <button
                onClick={() => currentIndex < CHAIR_PARTS_DATA.length - 1 && handleSelectPart(CHAIR_PARTS_DATA[currentIndex + 1].id)}
                disabled={currentIndex === CHAIR_PARTS_DATA.length - 1}
                className="btn-touch px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold disabled:opacity-40 flex items-center gap-1.5 shadow"
              >
                अगला पार्ट <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 944 SPARE PARTS GALLERY WITH HINDI CATEGORIES & DETAIL MODAL */}
      {activeTab === 'gallery' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white">
                सभी स्पेयर पार्ट्स संग्रह (944 फ़ोटो)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                किसी भी पार्ट पर क्लिक करें और उसका पूरा उपयोग, क्वालिटी जांच और ग्राहक को समझाने का तरीका पढ़ें।
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
                placeholder="पार्ट का नाम या नंबर लिखें..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {spairCategories.map((cat) => {
              const info = SPARE_CATEGORY_HINDI_MAP[cat];
              const cleanName = info ? info.label : cat.replace('स्पेयर पार्ट: ', '');
              const isSelected = selectedCat === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCat(cat)}
                  className={`btn-touch px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    isSelected
                      ? 'bg-primary-600 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {cleanName} ({allGallery[cat]?.length || 0})
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5 max-h-[700px] overflow-y-auto p-1">
              {currentGalleryPhotos.map((photo, idx) => (
                <button
                  key={photo.path + idx}
                  onClick={() => setSelectedSparePhoto(photo)}
                  className="text-left bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:border-primary-500 hover:shadow-md transition p-2.5 flex flex-col justify-between group"
                >
                  <div className="aspect-square w-full bg-white rounded-xl overflow-hidden flex items-center justify-center p-2 border border-slate-100">
                    <img
                      src={safeAssetUrl(photo.path)}
                      alt={photo.name}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-200"
                      loading="lazy"
                    />
                  </div>
                  <div className="mt-2 w-full">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate" title={photo.name}>
                      {photo.name}
                    </p>
                    <span className="mt-1.5 w-full py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 group-hover:bg-primary-600 group-hover:text-white rounded-lg text-[11px] font-bold text-center text-primary-700 dark:text-blue-300 transition block">
                      विवरण देखें →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Spare Part Detail Modal */}
          {selectedSparePhoto && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-3">
                  <div>
                    <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
                      {catInfo.label}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                      {toHindiModelName(selectedSparePhoto.name)}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      stopSpeech();
                      setIsSpeaking(false);
                      setSelectedSparePhoto(null);
                    }}
                    className="btn-touch p-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-red-100 text-slate-600 dark:text-slate-200 hover:text-red-600"
                    aria-label="बंद करें"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                  <img
                    src={safeAssetUrl(selectedSparePhoto.path)}
                    alt={selectedSparePhoto.name}
                    className="max-h-64 w-auto object-contain rounded-lg"
                  />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                    <span className="text-xs font-bold text-primary-700 dark:text-blue-300 block">यह किस काम का है?</span>
                    <p className="text-slate-800 dark:text-slate-100 font-medium mt-0.5">{catInfo.whatIsIt} {catInfo.use}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300 block">क्वालिटी जांच कैसे करें?</span>
                    <p className="text-slate-800 dark:text-slate-100 font-medium mt-0.5">{catInfo.qualityCheck}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block">ग्राहक को क्या बताएं?</span>
                    <p className="text-slate-800 dark:text-slate-100 font-semibold mt-0.5">"{catInfo.pitch}"</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => handleReadAloud(`${toHindiModelName(selectedSparePhoto.name)}। ${catInfo.whatIsIt}। ${catInfo.pitch}`)}
                    className="btn-touch px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" /> सुनें
                  </button>
                  <button
                    onClick={() => {
                      stopSpeech();
                      setIsSpeaking(false);
                      setSelectedSparePhoto(null);
                    }}
                    className="btn-touch px-5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
                  >
                    बंद करें
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ASSEMBLY GUIDE + INTERACTIVE PART JODO GAME */}
      {activeTab === 'assembly' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              कुर्सी कैसे बनती है? (असेंबली के 5 आसान कदम)
            </h2>
            <div className="space-y-3">
              {[
                { step: 1, title: 'बेस पर हाइड्रोलिक पंप लगाना', desc: 'क्रोम बेस के बीच वाले खांचे में हाइड्रोलिक पंप को सीधा बैठाकर नीचे से बड़ा बोल्ट कसा जाता है।', img: CHAIR_PARTS_DATA[0].photo },
                { step: 2, title: 'पंप के ऊपर सुरक्षा कवर लगाना', desc: 'पंप के ऊपर फाइबर कवर सरकाया जाता है ताकि अंदर बाल या पानी न जा सके।', img: CHAIR_PARTS_DATA[2].photo },
                { step: 3, title: 'सीट के नीचे थाला कसना', desc: '5mm लोहे के थाले को सीट के निचले फ्रेम पर 4 मजबूत बोल्ट से टाइट किया जाता है।', img: CHAIR_PARTS_DATA[3].photo },
                { step: 4, title: 'थाला लगी सीट को पंप पर चढ़ाना', desc: 'थाले के बीच के छेद को पंप की ऊपरी रॉड पर मजबूती से बैठाया जाता है।', img: CHAIR_PARTS_DATA[4].photo },
                { step: 5, title: 'बैकरेस्ट, गैस स्प्रिंग, हत्थे, हेडरेस्ट और फुटरेस्ट जोड़ना', desc: 'पीछे बैकरेस्ट, नीचे गैस स्प्रिंग, दोनों तरफ हैंडल, ऊपर हेडरेस्ट और आगे फुटरेस्ट फिट किया जाता है।', img: CHAIR_PARTS_DATA[5].photo },
              ].map((s) => (
                <div key={s.step} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4">
                  <span className="w-9 h-9 rounded-full bg-primary-600 text-white font-extrabold flex items-center justify-center text-sm flex-shrink-0">
                    {s.step}
                  </span>
                  <img src={safeAssetUrl(s.img)} alt={s.title} className="w-14 h-14 object-contain bg-white rounded-lg p-1 border border-slate-200 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">{s.title}</p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Part Jodo Tap Game */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  अभ्यास: "पार्ट जोड़ो" (नीचे से ऊपर सही क्रम में चुनें)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  कुर्सी बनाने के लिए सबसे नीचे के हिस्से (बेस) से शुरू करके एक-एक सही पार्ट पर टैप करें।
                </p>
              </div>
              <button
                onClick={() => {
                  setAssembledIds([]);
                  setAssemblyFeedback(null);
                  setAssemblyWrongCount(0);
                  setShowAssemblyHint(false);
                }}
                className="btn-touch px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> फिर से शुरू करें
              </button>
            </div>

            <div className="text-xs font-bold text-primary-700 dark:text-blue-300">
              जुड़े हुए पार्ट्स: {assembledIds.length} / {assemblyOrder.length}
            </div>

            {assemblyFeedback && (
              <div className={`p-3 rounded-xl text-sm font-bold ${
                assemblyFeedback.ok
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}>
                {assemblyFeedback.msg}
              </div>
            )}

            {assemblyWrongCount >= 2 && !showAssemblyHint && assembledIds.length < assemblyOrder.length && (
              <button
                onClick={() => setShowAssemblyHint(true)}
                className="btn-touch px-4 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1.5"
              >
                <Lightbulb className="w-4 h-4" /> संकेत दिखाओ
              </button>
            )}

            {showAssemblyHint && assembledIds.length < assemblyOrder.length && (
              <div className="p-3 bg-blue-50 text-primary-800 rounded-xl text-xs font-bold border border-blue-200">
                संकेत: अगला सही पार्ट है — "{CHAIR_PARTS_DATA.find(p => p.id === assemblyOrder[assembledIds.length])?.spokenName}"
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CHAIR_PARTS_DATA.map((part) => {
                const isDone = assembledIds.includes(part.id);
                return (
                  <button
                    key={part.id}
                    disabled={isDone}
                    onClick={() => handleAssemblyTap(part.id)}
                    className={`p-3 rounded-xl border text-center transition ${
                      isDone
                        ? 'bg-emerald-50 border-emerald-400 opacity-70'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-primary-500'
                    }`}
                  >
                    <img
                      src={safeAssetUrl(part.photo)}
                      alt={part.spokenName}
                      className="h-16 mx-auto object-contain bg-white rounded-lg p-1"
                    />
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-2 truncate">
                      {part.spokenName}
                    </p>
                    {isDone && <span className="text-[11px] font-bold text-emerald-700">जुड़ गया ✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PART IDENTIFICATION GAME (FIXED OPTIONS) */}
      {activeTab === 'game' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white">
                पार्ट पहचानो खेल
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                प्रश्न {gameQuestionIdx + 1} / {CHAIR_PARTS_DATA.length}
              </p>
            </div>
            <span className="text-xs font-bold px-3.5 py-1.5 bg-amber-100 text-amber-800 rounded-full">
              स्कोर: {gameScore} अंक
            </span>
          </div>

          <div className="max-w-lg mx-auto text-center space-y-4">
            <div className="aspect-square max-h-60 mx-auto bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-center">
              <img
                src={safeAssetUrl(currentQuizPart.photo)}
                alt="पार्ट पहचानो"
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <p className="font-extrabold text-slate-800 dark:text-white text-base">
              यह कौन सा पार्ट है? सही नाम चुनें:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {quizOptions.map((opt) => {
                let btnCls = 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-50';
                if (gameFeedback) {
                  if (opt.id === currentQuizPart.id) {
                    btnCls = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (opt.id === gameFeedback.pickedId && !gameFeedback.ok) {
                    btnCls = 'bg-red-500 text-white border-red-500';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleGameOptionClick(opt)}
                    className={`btn-touch p-3.5 rounded-xl border text-xs sm:text-sm font-bold transition ${btnCls}`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>

            {gameFeedback && (
              <div className="space-y-3 pt-2">
                <div className={`p-3.5 rounded-xl text-sm font-bold ${
                  gameFeedback.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {gameFeedback.ok
                    ? `शाबाश! बिल्कुल सही जवाब — यह "${currentQuizPart.spokenName}" है।`
                    : `कोई बात नहीं! सही उत्तर है: "${currentQuizPart.name}"।`}
                </div>
                <button
                  onClick={handleNextGameQuestion}
                  className="btn-touch px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-sm shadow"
                >
                  अगला प्रश्न →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
