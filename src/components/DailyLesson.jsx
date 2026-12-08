import React, { useState } from 'react';
import { DAYS_CURRICULUM } from '../data/curriculum';
import { safeAssetUrl, speakHindi, stopSpeech } from '../utils/i18n';
import {
  CheckCircle2, Volume2, VolumeX, BookOpen, HelpCircle,
  Star, ArrowLeft, MessageSquare, Users, Eye
} from 'lucide-react';

export default function DailyLesson({ dayNumber, currentUser, onCompleteDay, onBackToRoadmap }) {
  const lesson = DAYS_CURRICULUM.find(d => d.day === dayNumber) || DAYS_CURRICULUM[0];
  const [diaryLearned, setDiaryLearned] = useState(currentUser.diaries?.[dayNumber]?.learned || '');
  const [diaryDoubt, setDiaryDoubt] = useState(currentUser.diaries?.[dayNumber]?.doubt || '');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fontSizeClass, setFontSizeClass] = useState('text-base');

  // Role-play state
  const [roleplayReply, setRoleplayReply] = useState('');
  const [showModelReply, setShowModelReply] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const handleReadAloud = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
    } else {
      const fullText = `${lesson.title}। आज का लक्ष्य: ${lesson.goal}। ${lesson.learn.join('। ')}`;
      const ok = speakHindi(fullText, () => setIsSpeaking(false));
      if (ok) setIsSpeaking(true);
    }
  };

  const handleQuizSelect = (qIdx, optIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx });
  };

  const handleQuizSubmit = () => {
    let score = 0;
    lesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.ans) score++;
    });
    const percentage = Math.round((score / lesson.quiz.length) * 100);
    setQuizScore(percentage);
    setQuizSubmitted(true);
  };

  const handleFinishDay = () => {
    stopSpeech();
    setIsSpeaking(false);
    onCompleteDay(dayNumber, { learned: diaryLearned, doubt: diaryDoubt }, quizScore || 100);
  };

  const isCompleted = currentUser.completedDays?.includes(dayNumber);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <button
            onClick={() => {
              stopSpeech();
              onBackToRoadmap();
            }}
            className="inline-flex items-center gap-1.5 text-primary-600 dark:text-blue-400 font-bold text-sm mb-2 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> 21-दिन का रोडमैप
          </button>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-primary-100 dark:bg-blue-900/50 text-primary-700 dark:text-blue-200 font-extrabold rounded-full text-xs">
              दिन {lesson.day}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
              सप्ताह {lesson.week}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-1">
            {lesson.title}
          </h1>
        </div>

        {/* Accessibility & Audio Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            onClick={() => setFontSizeClass(fontSizeClass === 'text-base' ? 'text-lg' : 'text-base')}
            className="btn-touch px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {fontSizeClass === 'text-base' ? 'अक्षर बड़े करें' : 'सामान्य अक्षर'}
          </button>
          <button
            onClick={handleReadAloud}
            className={`btn-touch px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              isSpeaking
                ? 'bg-red-500 text-white'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? 'आवाज़ रोकें' : 'बोलकर सुनें'}</span>
          </button>
        </div>
      </div>

      {/* 1. आज का लक्ष्य */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-primary-600 p-4 sm:p-5 rounded-r-2xl">
        <h3 className="text-primary-800 dark:text-blue-300 font-extrabold text-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> आज का लक्ष्य
        </h3>
        <p className="text-slate-800 dark:text-slate-100 font-semibold text-base sm:text-lg mt-1">
          {lesson.goal}
        </p>
      </div>

      {/* 2. सीखिए (Lesson Notes) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-2">
          सीखिए (आज का मुख्य पाठ)
        </h3>
        <div className={`space-y-3 text-slate-700 dark:text-slate-200 leading-relaxed ${fontSizeClass}`}>
          {lesson.learn.map((para, idx) => (
            <p key={idx} className="bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-700">
              {para}
            </p>
          ))}
        </div>
      </div>

      {/* 3. देखिए (Visuals) */}
      {lesson.visual && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            देखिए (चित्र व मुख्य बिंदु)
          </h3>
          <div className="p-4 bg-slate-100 dark:bg-slate-900/60 rounded-xl text-center space-y-2.5">
            {lesson.visual.placeholder && (
              <img
                src={safeAssetUrl(lesson.visual.placeholder)}
                alt={lesson.visual.title}
                className="max-h-56 mx-auto rounded-lg object-contain shadow-sm bg-white p-2"
              />
            )}
            <p className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">{lesson.visual.title}</p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{lesson.visual.note}</p>
          </div>
        </div>
      )}

      {/* 4. करके देखिए (Practical Activity) */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 space-y-2">
        <h3 className="text-amber-800 dark:text-amber-300 font-bold text-base flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-600" />
          करके देखिए (आज का व्यावहारिक कार्य)
        </h3>
        <p className="text-slate-800 dark:text-slate-100 font-medium text-sm sm:text-base">
          {lesson.practice}
        </p>
      </div>

      {/* 5. रोल-प्ले / अभ्यास (Interactive Role-Play) */}
      {lesson.roleplay && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" />
              रोल-प्ले अभ्यास (ग्राहक से बातचीत)
            </h3>
            <button
              onClick={() =>
                speakHindi(
                  `ग्राहक: ${lesson.roleplay.customer}। आदर्श सेल्सपर्सन उत्तर: ${lesson.roleplay.salesperson}`
                )
              }
              className="btn-touch px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-primary-700 dark:text-blue-300 text-xs font-bold flex items-center gap-1"
            >
              <Volume2 className="w-4 h-4" /> सुनें
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-xs font-black text-primary-700 dark:text-blue-300">ग्राहक ने कहा:</span>
            <p className="text-base font-bold text-slate-800 dark:text-white">
              "{lesson.roleplay.customer}"
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              आप ग्राहक को क्या जवाब देंगे? यहाँ लिखकर अभ्यास करें:
            </label>
            <textarea
              value={roleplayReply}
              onChange={(e) => setRoleplayReply(e.target.value)}
              placeholder="अपना जवाब सरल हिंदी में लिखें..."
              rows={3}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <button
            onClick={() => setShowModelReply(!showModelReply)}
            className="btn-touch px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Eye className="w-4 h-4" /> {showModelReply ? 'आदर्श उत्तर छुपाएँ' : 'आदर्श उत्तर से मिलाएँ'}
          </button>

          {showModelReply && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <span className="text-xs font-black text-emerald-800 dark:text-emerald-300">आदर्श सेल्सपर्सन उत्तर:</span>
              <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
                "{lesson.roleplay.salesperson}"
              </p>
            </div>
          )}
        </div>
      )}

      {/* 6. क्विज़ (Quiz Section) */}
      {lesson.quiz && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary-600" />
            आज का क्विज़
          </h3>

          <div className="space-y-5">
            {lesson.quiz.map((q, qIdx) => (
              <div key={qIdx} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <p className="font-bold text-slate-800 dark:text-white text-base">
                  प्रश्न {qIdx + 1}: {q.q}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = quizAnswers[qIdx] === optIdx;
                    let btnStyle = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-blue-50';
                    if (isSelected) btnStyle = 'bg-primary-600 text-white font-bold border-primary-600';
                    if (quizSubmitted) {
                      if (optIdx === q.ans) btnStyle = 'bg-emerald-600 text-white font-bold border-emerald-600';
                      else if (isSelected && optIdx !== q.ans) btnStyle = 'bg-red-500 text-white border-red-500';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleQuizSelect(qIdx, optIdx)}
                        className={`btn-touch p-3 text-left rounded-xl border transition text-sm font-medium ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    💡 <strong>सही उत्तर की वजह:</strong> {q.exp}
                  </p>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                onClick={handleQuizSubmit}
                disabled={Object.keys(quizAnswers).length < lesson.quiz.length}
                className="w-full btn-touch bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold rounded-xl text-base shadow"
              >
                टेस्ट जमा करें
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-center border border-blue-200 dark:border-blue-800">
                <span className="text-xl font-extrabold text-primary-700 dark:text-blue-200">
                  आपका स्कोर: {quizScore}%
                </span>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-1">
                  {quizScore >= 70
                    ? 'बहुत बढ़िया! आपने यह टेस्ट पास कर लिया है।'
                    : 'थोड़ी और मेहनत करें। पाठ दोबारा पढ़कर फिर से प्रयास करें।'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. आज की सीख (Summary) */}
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5 space-y-2">
        <h3 className="text-emerald-800 dark:text-emerald-300 font-bold text-base flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          आज की सीख
        </h3>
        <ul className="list-disc list-inside text-sm sm:text-base text-slate-800 dark:text-slate-100 space-y-1 font-medium">
          {lesson.summary.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </div>

      {/* 8. कल की तैयारी */}
      <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl text-center text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        🚀 <strong>कल की तैयारी:</strong> {lesson.tomorrow}
      </div>

      {/* 9. मेरी डायरी */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary-600" />
          मेरी डायरी (आज आपने क्या सीखा?)
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              आज की सबसे मुख्य बात:
            </label>
            <textarea
              value={diaryLearned}
              onChange={(e) => setDiaryLearned(e.target.value)}
              placeholder="आज की सबसे मुख्य सीख यहाँ लिखें..."
              rows={2}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              कोई सवाल या शंका:
            </label>
            <textarea
              value={diaryDoubt}
              onChange={(e) => setDiaryDoubt(e.target.value)}
              placeholder="अगर मन में कोई सवाल है तो यहाँ लिखें..."
              rows={2}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <button
          onClick={handleFinishDay}
          className="w-full btn-touch py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-lg transition text-base flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-6 h-6" />
          <span>{isCompleted ? 'डायरी अपडेट करें' : 'समझ आ गया (दिन पूरा करें)'}</span>
        </button>
      </div>
    </div>
  );
}
