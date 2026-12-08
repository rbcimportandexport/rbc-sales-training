import React, { useState } from 'react';
import productsCatalog from '../data/productsCatalog.json';
import { getProductDetailInfo, getHindiSubfolder } from '../data/productDetailsHelper';
import { safeAssetUrl, speakHindi, stopSpeech, toHindiModelName } from '../utils/i18n';
import {
  Armchair, Bed, Truck, Bath, Sparkles, Search,
  ArrowLeft, Volume2, VolumeX, CheckCircle2, ShieldCheck,
  HelpCircle, Wrench, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Layers
} from 'lucide-react';

export default function ProductsShowcase({ onOpenPart }) {
  const [selectedBrand, setSelectedBrand] = useState('all'); // 'all' | 'rbc' | 'rama'
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const rawCombined = [
    ...productsCatalog.chair.map(i => ({ ...i, catKey: 'chair' })),
    ...productsCatalog.bed.map(i => ({ ...i, catKey: 'bed' })),
    ...productsCatalog.trolley.map(i => ({ ...i, catKey: 'trolley' })),
    ...productsCatalog.shampoo.map(i => ({ ...i, catKey: 'shampoo' })),
    ...productsCatalog.manipedi.map(i => ({ ...i, catKey: 'manipedi' })),
    ...(productsCatalog.stool || []).map(i => ({ ...i, catKey: 'stool' }))
  ];

  const matchesBrand = (item) => {
    const isRama = item.name.toUpperCase().includes('RAMA');
    if (selectedBrand === 'rama') return isRama;
    if (selectedBrand === 'rbc') return !isRama;
    return true;
  };

  const brandFilteredAll = rawCombined.filter(matchesBrand);

  const catMeta = {
    all: { label: 'सभी उत्पाद', count: brandFilteredAll.length, icon: Sparkles, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40 dark:text-indigo-300' },
    chair: { label: 'कुर्सियाँ', count: productsCatalog.chair.filter(matchesBrand).length, icon: Armchair, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/40 dark:text-blue-300' },
    bed: { label: 'मसाज बेड', count: productsCatalog.bed.filter(matchesBrand).length, icon: Bed, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/40 dark:text-purple-300' },
    trolley: { label: 'ट्रॉली', count: productsCatalog.trolley.filter(matchesBrand).length, icon: Truck, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/40 dark:text-amber-300' },
    shampoo: { label: 'शैम्पू स्टेशन', count: productsCatalog.shampoo.filter(matchesBrand).length, icon: Bath, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/40 dark:text-cyan-300' },
    manipedi: { label: 'मैनी-पेडी', count: productsCatalog.manipedi.filter(matchesBrand).length, icon: Sparkles, color: 'text-rose-600 bg-rose-50 dark:bg-rose-900/40 dark:text-rose-300' },
    stool: { label: 'सैलून स्टूल', count: (productsCatalog.stool || []).filter(matchesBrand).length, icon: Armchair, color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/40 dark:text-teal-300' },
  };

  const sourceList = selectedCat === 'all'
    ? brandFilteredAll
    : (productsCatalog[selectedCat] || []).filter(matchesBrand).map(i => ({ ...i, catKey: selectedCat }));

  const currentItems = sourceList.filter(item => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      getHindiSubfolder(item.subfolder).toLowerCase().includes(q)
    );
  });

  const handleOpenDetail = (idx) => {
    stopSpeech();
    setIsSpeaking(false);
    setIsZoomed(false);
    setSelectedIndex(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseDetail = () => {
    stopSpeech();
    setIsSpeaking(false);
    setIsZoomed(false);
    setSelectedIndex(null);
  };

  // DETAIL VIEW WHEN USER SELECTS ANY PRODUCT
  if (selectedIndex !== null && currentItems[selectedIndex]) {
    const prod = currentItems[selectedIndex];
    const detail = getProductDetailInfo(prod, prod.catKey);

    const toggleSpeak = () => {
      if (isSpeaking) {
        stopSpeech();
        setIsSpeaking(false);
      } else {
        const script = `${detail.catTitle}, मॉडल ${toHindiModelName(detail.modelName)}। ${detail.whatIsIt}। ग्राहक को कैसे बेचें: ${detail.salesPitch}`;
        const ok = speakHindi(script, () => setIsSpeaking(false));
        if (ok) setIsSpeaking(true);
      }
    };

    return (
      <div className="space-y-5 max-w-5xl mx-auto pb-16">
        {/* Top Action Bar */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCloseDetail}
            className="btn-touch px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-sm flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" /> सभी उत्पादों पर वापस जाएँ
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenDetail(Math.max(0, selectedIndex - 1))}
              disabled={selectedIndex === 0}
              className="btn-touch px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> पिछला
            </button>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
              {selectedIndex + 1} / {currentItems.length}
            </span>
            <button
              onClick={() => handleOpenDetail(Math.min(currentItems.length - 1, selectedIndex + 1))}
              disabled={selectedIndex === currentItems.length - 1}
              className="btn-touch px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold disabled:opacity-40 flex items-center gap-1 shadow"
            >
              अगला <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Detail Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Column: Crisp Photo + Zoom */}
            <div className="md:col-span-5 bg-slate-50 dark:bg-slate-900/60 p-6 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700">
              <div className="w-full flex justify-between items-center mb-3">
                <span className="text-xs font-extrabold px-3 py-1 bg-blue-100 dark:bg-blue-900/60 text-primary-800 dark:text-blue-200 rounded-full">
                  {detail.brand} • {detail.subTitle}
                </span>
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
                  className="btn-touch px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 shadow-sm"
                >
                  {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                  {isZoomed ? 'सामान्य' : 'बड़ा देखें'}
                </button>
              </div>

              <div
                onClick={() => setIsZoomed(!isZoomed)}
                className="w-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-center cursor-pointer overflow-auto max-h-[420px]"
              >
                <img
                  src={safeAssetUrl(prod.photo)}
                  alt={detail.modelName}
                  className={`object-contain transition-transform duration-300 ${
                    isZoomed ? 'scale-150 cursor-zoom-out' : 'max-h-80 w-auto cursor-zoom-in'
                  }`}
                />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-3 text-center">
                फ़ोटो को बड़ा देखने के लिए उस पर टैप करें
              </p>
            </div>

            {/* Right Column: Complete Hindi Explanation */}
            <div className="md:col-span-7 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
                <div>
                  <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
                    {detail.catTitle}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
                    {toHindiModelName(detail.modelName)}
                  </h1>
                </div>

                <button
                  onClick={toggleSpeak}
                  className={`btn-touch px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow transition ${
                    isSpeaking
                      ? 'bg-red-500 text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {isSpeaking ? 'आवाज़ रोकें' : 'बोलकर सुनें'}
                </button>
              </div>

              {/* 1. यह उत्पाद क्या है? */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 space-y-1">
                <h3 className="text-xs font-extrabold text-primary-800 dark:text-blue-300">
                  1. यह उत्पाद क्या है?
                </h3>
                <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                  {detail.whatIsIt}
                </p>
              </div>

              {/* 2. किस सैलून के लिए सबसे सही है? */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  2. किस सैलून के लिए सबसे सही है?
                </h3>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {detail.bestFor}
                </p>
              </div>

              {/* 3. मुख्य विशेषताएँ */}
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  3. मुख्य विशेषताएँ और मजबूती
                </h3>
                <ul className="space-y-2">
                  {detail.keyFeatures.map((feat, fIdx) => (
                    <li
                      key={fIdx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Training Cards */}
          <div className="p-6 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Sales Pitch */}
            <div className="md:col-span-2 p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 space-y-2">
              <h3 className="text-sm font-black text-emerald-900 dark:text-emerald-300">
                4. ग्राहक को कैसे समझाएँ और बेचें? (तैयार सेल्स बात)
              </h3>
              <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                "{detail.salesPitch}"
              </p>
            </div>

            {/* Parts Used */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
              <h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary-600" />
                5. इसमें लगने वाले मुख्य पार्ट्स
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                किसी भी पार्ट पर क्लिक करके उसकी पूरी जानकारी देखें:
              </p>
              <div className="flex flex-wrap gap-2">
                {detail.partsUsed.map((pt, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => onOpenPart && onOpenPart(pt.id)}
                    className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 hover:bg-primary-600 hover:text-white text-primary-800 dark:text-blue-200 text-xs font-bold border border-blue-200 dark:border-blue-700 transition"
                  >
                    {pt.name} →
                  </button>
                ))}
              </div>
            </div>

            {/* Care Tips */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-600" />
                6. देखभाल और रखरखाव के नियम
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                {detail.careTips.map((tip, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-2">
                    <span className="font-black text-amber-600">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer FAQ */}
            <div className="md:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
              <h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary-600" />
                7. ग्राहक के आम सवाल और आपके सही जवाब
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detail.customerFaq.map((faq, qIdx) => (
                  <div key={qIdx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                    <p className="text-xs font-extrabold text-primary-700 dark:text-blue-300">
                      सवाल: {faq.q}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                      जवाब: {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Honest Policy Box */}
            <div className="md:col-span-2 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row justify-between gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <span>📌 {detail.priceNote}</span>
              <span>🛡️ {detail.warrantyNote}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // GRID CATALOG VIEW
  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-16">
      {/* Header & Search */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
              सैलून फर्नीचर उत्पाद सूची
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-0.5">
              चेयर, बेड, ट्रॉली और शैम्पू स्टेशन
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              किसी भी उत्पाद पर क्लिक करें और उसकी पूरी जानकारी, खूबियाँ व बेचने का तरीका देखें।
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="मॉडल नंबर खोजें (जैसे 434, 280, 935)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Brand Filter Pills (RBC vs RAMA) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300 mr-1">
            ब्रांड चुनें:
          </span>
          {[
            { id: 'all', label: `सभी ब्रांड (${rawCombined.length})` },
            { id: 'rbc', label: `आरबीसी (${rawCombined.filter(i => !i.name.toUpperCase().includes('RAMA')).length})` },
            { id: 'rama', label: `रामा (${rawCombined.filter(i => i.name.toUpperCase().includes('RAMA')).length})` }
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setSelectedBrand(b.id);
                setSelectedIndex(null);
              }}
              className={`btn-touch px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${
                selectedBrand === b.id
                  ? 'bg-primary-600 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Category Filter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1">
          {Object.entries(catMeta).map(([catKey, meta]) => {
            const Icon = meta.icon;
            const isSelected = selectedCat === catKey;
            return (
              <button
                key={catKey}
                onClick={() => {
                  setSelectedCat(catKey);
                  setSelectedIndex(null);
                }}
                className={`btn-touch p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${
                  isSelected
                    ? 'border-primary-600 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-primary-500/20 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-700'
                }`}
              >
                <div className={`p-1.5 rounded-lg flex-shrink-0 ${meta.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">
                    {meta.label}
                  </p>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {meta.count} मॉडल
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Products Grid */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white">
            {catMeta[selectedCat]?.label} ({currentItems.length} मॉडल)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            पूरी जानकारी के लिए मॉडल चुनें
          </span>
        </div>

        {currentItems.length === 0 ? (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-sm font-semibold">
            कुछ नहीं मिला, दूसरा शब्द या नंबर लिखकर देखिए।
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {currentItems.map((prod, idx) => (
              <button
                key={prod.photo + idx}
                onClick={() => handleOpenDetail(idx)}
                className="text-left bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:border-primary-500 hover:shadow-lg transition p-2.5 flex flex-col justify-between group"
              >
                <div className="aspect-square w-full bg-white dark:bg-slate-800 rounded-xl overflow-hidden flex items-center justify-center p-2 border border-slate-100 dark:border-slate-700">
                  <img
                    src={safeAssetUrl(prod.photo)}
                    alt={prod.name}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
                    loading="lazy"
                  />
                </div>

                <div className="mt-2.5 w-full">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-primary-800 dark:text-blue-200 rounded-full inline-block mb-1 truncate max-w-full">
                    {getHindiSubfolder(prod.subfolder)}
                  </span>
                  <p className="font-extrabold text-slate-800 dark:text-white text-xs sm:text-sm truncate" title={toHindiModelName(prod.name)}>
                    {toHindiModelName(prod.name)}
                  </p>
                </div>

                <div className="mt-2.5 w-full py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 group-hover:bg-primary-600 group-hover:text-white group-hover:border-primary-600 rounded-xl text-xs font-bold text-center text-primary-700 dark:text-blue-300 transition shadow-sm">
                  पूरी जानकारी देखें →
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
