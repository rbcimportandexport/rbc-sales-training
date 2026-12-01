import React, { useState } from 'react';
import { SALES_SCRIPTS_DATA, PROBLEM_SOLUTIONS_DATA } from '../data/scriptsData';
import { safeAssetUrl, speakHindi, stopSpeech } from '../utils/i18n';
import { Search, Wrench, Volume2, VolumeX, ShieldAlert, PlayCircle } from 'lucide-react';

export default function ScriptsAndProblems() {
  const [activeCategory, setActiveCategory] = useState('incoming'); // 'incoming' | 'followup' | 'objection' | 'closing' | 'problems'
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingId, setSpeakingId] = useState(null);

  const filteredScripts = SALES_SCRIPTS_DATA.filter(s => {
    if (activeCategory !== 'problems' && s.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.tips.toLowerCase().includes(q) ||
        s.dialogue.some(d => d.text.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const filteredProblems = PROBLEM_SOLUTIONS_DATA.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.cause.toLowerCase().includes(q) ||
      p.solution.toLowerCase().includes(q)
    );
  });

  const handleToggleSpeak = (id, text) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
    } else {
      const ok = speakHindi(text, () => setSpeakingId(null));
      if (ok) setSpeakingId(id);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
            कॉल और फील्ड सहायता
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-1">
            कॉल स्क्रिप्ट, आपत्ति समाधान व तकनीकी सहायता
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            फोन कॉल पर क्या बोलें, 'महंगा है' का क्या जवाब दें, और तकनीकी समस्याओं के वीडियो समाधान।
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="सवाल या समस्या खोजें (जैसे: महंगा, फॉलो-अप, जैक, हेडरेस्ट)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => setActiveCategory('incoming')}
            className={`btn-touch px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeCategory === 'incoming'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            आने वाली कॉल
          </button>

          <button
            onClick={() => setActiveCategory('followup')}
            className={`btn-touch px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeCategory === 'followup'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            फॉलो-अप व व्हाट्सएप
          </button>

          <button
            onClick={() => setActiveCategory('objection')}
            className={`btn-touch px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeCategory === 'objection'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            आपत्ति: 'महंगा है', 'सोचूंगा'
          </button>

          <button
            onClick={() => setActiveCategory('closing')}
            className={`btn-touch px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeCategory === 'closing'
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
            }`}
          >
            डील क्लोज़िंग व पेमेंट
          </button>

          <button
            onClick={() => setActiveCategory('problems')}
            className={`btn-touch px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeCategory === 'problems'
                ? 'bg-amber-600 text-white shadow'
                : 'bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700 hover:bg-amber-100'
            }`}
          >
            <Wrench className="w-4 h-4" /> तकनीकी समस्या व वीडियो हल
          </button>
        </div>
      </div>

      {/* Scripts View */}
      {activeCategory !== 'problems' && (
        <div className="space-y-4">
          {filteredScripts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center text-sm font-semibold text-slate-500 border border-slate-200 dark:border-slate-700">
              कुछ नहीं मिला, दूसरा शब्द लिखकर देखिए।
            </div>
          ) : (
            filteredScripts.map((script) => (
              <div key={script.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{script.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">स्थिति: {script.situation}</p>
                  </div>
                  <button
                    onClick={() =>
                      handleToggleSpeak(
                        script.id,
                        script.dialogue.map(d => `${d.speaker}: ${d.text}`).join('। ')
                      )
                    }
                    className={`btn-touch px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                      speakingId === script.id
                        ? 'bg-red-500 text-white'
                        : 'bg-blue-50 dark:bg-blue-900/40 text-primary-600 dark:text-blue-300'
                    }`}
                  >
                    {speakingId === script.id ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{speakingId === script.id ? 'रोकें' : 'सुनें'}</span>
                  </button>
                </div>

                {/* Dialogue Box */}
                <div className="space-y-2.5 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                  {script.dialogue.map((d, dIdx) => (
                    <div
                      key={dIdx}
                      className={`p-3 rounded-xl text-sm ${
                        d.speaker === 'सेल्सपर्सन'
                          ? 'bg-blue-100/70 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-slate-900 dark:text-slate-100 ml-3'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 mr-3'
                      }`}
                    >
                      <span className="text-[11px] font-black block mb-0.5 text-primary-700 dark:text-blue-300">
                        {d.speaker}:
                      </span>
                      <p className="font-medium leading-relaxed">{d.text}</p>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 font-semibold">
                  💡 <strong>खास सलाह:</strong> {script.tips}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Problem Solutions View with Real Local Video Players */}
      {activeCategory === 'problems' && (
        <div className="space-y-4">
          {filteredProblems.map((prob) => (
            <div key={prob.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{prob.title}</h3>
                </div>
                <button
                  onClick={() => handleToggleSpeak(prob.id, `${prob.title}। कारण: ${prob.cause}। आसान समाधान: ${prob.solution}`)}
                  className="btn-touch px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-primary-700 dark:text-blue-300 text-xs font-bold flex items-center gap-1"
                >
                  <Volume2 className="w-4 h-4" /> सुनें
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
                  <span className="text-xs font-bold text-red-700 dark:text-red-300 block">समस्या का कारण:</span>
                  <p className="text-slate-800 dark:text-slate-100 font-medium mt-0.5">{prob.cause}</p>
                </div>
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block">आसान समाधान:</span>
                  <p className="text-slate-800 dark:text-slate-100 font-medium mt-0.5">{prob.solution}</p>
                </div>
              </div>

              {/* Embedded Real Video Player */}
              {prob.videoPath && (
                <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-700">
                  <div className="px-4 py-2 bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-2">
                    <PlayCircle className="w-4 h-4 text-amber-400" />
                    समाधान का वीडियो देखें:
                  </div>
                  <video
                    controls
                    preload="metadata"
                    className="w-full max-h-80 bg-black"
                    src={safeAssetUrl(prob.videoPath)}
                  >
                    आपका ब्राउज़र वीडियो चलाने में असमर्थ है।
                  </video>
                </div>
              )}

              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-xs sm:text-sm text-primary-900 dark:text-blue-200 font-semibold">
                🗣️ <strong>ग्राहक को क्या बताएं:</strong> {prob.customerAdvice}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
