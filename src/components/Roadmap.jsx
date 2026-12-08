import React from 'react';
import { DAYS_CURRICULUM } from '../data/curriculum';
import { CheckCircle2, Lock } from 'lucide-react';

export default function Roadmap({ currentUser, onSelectDay }) {
  const completedDays = currentUser.completedDays || [];
  const currentDay = currentUser.currentDay || 1;

  const week1 = DAYS_CURRICULUM.filter(d => d.week === 1);
  const week2 = DAYS_CURRICULUM.filter(d => d.week === 2);
  const week3 = DAYS_CURRICULUM.filter(d => d.week === 3);

  const renderWeek = (title, daysList, weekNum) => (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <h2 className="flex-1 min-w-0 break-words text-base sm:text-lg font-extrabold text-slate-800 dark:text-white">
          {title}
        </h2>
        <span className="shrink-0 text-xs font-bold px-2.5 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-300">
          सप्ताह {weekNum}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {daysList.map((dayItem) => {
          const isDone = completedDays.includes(dayItem.day);
          const isCurrent = dayItem.day === currentDay;
          const isLocked = dayItem.day > currentDay;

          let cardBg = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-primary-400';
          if (isDone) cardBg = 'bg-emerald-50/70 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700 text-slate-800 dark:text-slate-100';
          if (isCurrent) cardBg = 'bg-blue-50/90 dark:bg-blue-900/30 border-primary-500 shadow-md ring-2 ring-primary-500/20';

          return (
            <div
              key={dayItem.day}
              onClick={() => !isLocked && onSelectDay(dayItem.day)}
              className={`p-3.5 sm:p-4 rounded-xl border transition flex items-center justify-between gap-3 ${cardBg} ${
                isLocked ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-900/40' : 'cursor-pointer active:scale-98'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0 ${
                    isDone
                      ? 'bg-emerald-600 text-white shadow'
                      : isCurrent
                      ? 'bg-primary-600 text-white shadow'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isLocked ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : (
                    dayItem.day
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      दिन {dayItem.day}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 bg-amber-400 text-blue-950 rounded-full">
                        आज का पाठ
                      </span>
                    )}
                    {isDone && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        पूरा हुआ ✓
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm sm:text-base leading-snug truncate">
                    {dayItem.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {dayItem.goal}
                  </p>
                </div>
              </div>

              <div className="flex-shrink-0">
                {!isLocked ? (
                  <button className="btn-touch px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-primary-600 dark:text-blue-300 font-bold text-xs shadow-sm hover:bg-primary-50">
                    खोलें
                  </button>
                ) : (
                  <Lock className="w-4 h-4 text-slate-400 mr-2" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-blue-800 to-indigo-900 rounded-2xl p-6 text-white shadow-lg space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black">
          28-दिवसीय सीखने का सफर
        </h1>
        <p className="text-blue-100 text-sm">
          प्रत्येक दिन का पाठ और क्विज़ पूरा करते ही अगला दिन अपने आप खुल जाएगा।
        </p>
      </div>

      {renderWeek("सप्ताह 1: कंपनी और सेल्स की बुनियाद (दिन 1 से 7)", week1, 1)}
      {renderWeek("सप्ताह 2: उत्पाद, पार्ट्स और 9 विभाग (दिन 8 से 14)", week2, 2)}
      {renderWeek("सप्ताह 3: लीड्स, कॉल और कस्टमर डीलिंग (दिन 15 से 21)", week3, 3)}
      {renderWeek("सप्ताह 4: प्रैक्टिस और फाइनल तैयारी (दिन 22 से 28)", DAYS_CURRICULUM.filter(d => d.week === 4), 4)}
    </div>
  );
}
