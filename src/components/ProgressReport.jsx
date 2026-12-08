import React, { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Award, CheckCircle2, Download } from 'lucide-react';
import { COURSE_DAYS } from '../constants';

export default function ProgressReport({ currentUser }) {
  const certRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const completedCount = currentUser.completedDays?.length || 0;
  const scores = Object.values(currentUser.testScores || {});
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const isEligible = (completedCount >= COURSE_DAYS && avgScore >= 70) || currentUser.role !== 'learner';

  const downloadPDF = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      doc.addImage(imgData, 'PNG', 0, 0, 297, 210);
      doc.save(`आरबीसी_सेल्स_सर्टिफिकेट_${currentUser.name}.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
        <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
          व्यक्तिगत रिपोर्ट
        </span>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          मेरी प्रगति रिपोर्ट और सेल्स सर्टिफिकेट
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          आपकी 28-दिन की दैनिक सीख, क्विज़ स्कोर और आधिकारिक आरबीसी सेल्स प्रमाण-पत्र।
        </p>
      </div>

      {/* Progress Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">कुल दिन पूरे हुए</span>
          <p className="text-2xl font-black text-primary-700 dark:text-blue-300 mt-1">
            {completedCount} <span className="text-sm font-semibold text-slate-400">/ {COURSE_DAYS} दिन</span>
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 mt-3">
            <div
              className="bg-primary-600 h-full rounded-full"
              style={{ width: `${Math.min(100, (completedCount / COURSE_DAYS) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">औसत क्विज़ स्कोर</span>
          <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mt-1">
            {avgScore}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">पास अंक: 70%</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">सीखे गए कुर्सी पार्ट्स</span>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1">
            {currentUser.learnedParts?.length || 0} <span className="text-sm font-semibold text-slate-400">/ 10</span>
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 mt-3">
            <div
              className="bg-emerald-600 h-full rounded-full"
              style={{ width: `${Math.min(100, ((currentUser.learnedParts?.length || 0) / 10) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">विभाग ट्रेनिंग</span>
          <p className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">
            {Object.values(currentUser.departmentSignoffs || {}).filter(Boolean).length}{' '}
            <span className="text-sm font-semibold text-slate-400">/ 9</span>
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 mt-3">
            <div
              className="bg-amber-500 h-full rounded-full"
              style={{
                width: `${Math.min(
                  100,
                  (Object.values(currentUser.departmentSignoffs || {}).filter(Boolean).length / 9) * 100
                )}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Visual Certificate Preview (100% Hindi Devanagari) */}
      <div
        ref={certRef}
        className="bg-gradient-to-br from-amber-50 via-white to-blue-50 rounded-2xl p-6 sm:p-10 border-4 border-primary-700 shadow-xl space-y-5 text-center relative"
      >
        <div className="border-2 border-amber-500 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex p-3 bg-amber-100 text-amber-800 rounded-full">
            <Award className="w-12 h-12 text-amber-600" />
          </div>
          <p className="text-sm font-black text-primary-800 tracking-wide">
            आरबीसी सैलून फर्नीचर (RBC)
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            आरबीसी प्रमाणित सेल्स सर्टिफिकेट
          </h2>
          <p className="text-sm text-slate-600">
            यह प्रमाण-पत्र सम्मानपूर्वक प्रदान किया जाता है:
          </p>
          <p className="text-2xl sm:text-3xl font-black text-primary-700 border-b-2 border-amber-400 inline-block pb-1 px-6">
            {currentUser.name}
          </p>
          <p className="text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
            जिन्होंने 28-दिवसीय सेल्स शिक्षा, सैलून फर्नीचर उत्पाद, 10 कुर्सी पार्ट्स, 9 विभागों की कार्यप्रणाली और ग्राहक डीलिंग का प्रशिक्षण सफलतापूर्वक पूरा किया है।
          </p>

          <div className="pt-6 flex justify-between items-end max-w-lg mx-auto text-xs font-bold text-slate-700">
            <div className="text-center">
              <div className="w-32 border-t border-slate-500 pt-1">सेल्स ट्रेनर</div>
            </div>
            <div className="text-center">
              <div className="w-32 border-t border-slate-500 pt-1">संस्थापक / प्रबंधक</div>
            </div>
          </div>
        </div>
      </div>

      {/* Download / Eligibility Status */}
      <div className="text-center">
        {isEligible ? (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" /> सर्टिफिकेट डाउनलोड के लिए तैयार है
            </div>
            <div>
              <button
                onClick={downloadPDF}
                disabled={downloading}
                className="btn-touch px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow-lg transition text-base inline-flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                {downloading ? 'तैयार हो रहा है...' : 'सर्टिफिकेट डाउनलोड करें (पीडीएफ)'}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl max-w-md mx-auto text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            🔒 सर्टिफिकेट पाने के लिए सभी 28 दिन पूरे करें और क्विज़ में कम से कम 70% अंक लाएँ।
          </div>
        )}
      </div>
    </div>
  );
}
