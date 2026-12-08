import React, { useState, useEffect } from 'react';
import { getCurrentUser, setCurrentUser, getStoredUsers, saveStoredUsers, getCompanyConfig } from './utils/storage';
import { t } from './utils/i18n';
import LoginScreen from './components/LoginScreen';
import Navigation from './components/Navigation';
import DailyLesson from './components/DailyLesson';
import Roadmap from './components/Roadmap';
import PartsSection from './components/PartsSection';
import ProductsShowcase from './components/ProductsShowcase';
import ScriptsAndProblems from './components/ScriptsAndProblems';
import DepartmentsTracker from './components/DepartmentsTracker';
import ProgressReport from './components/ProgressReport';
import TrainerAdminPortal from './components/TrainerAdminPortal';
import { AlertTriangle, Layers, PhoneCall, Award, Armchair, Building2, Bell, Calendar } from 'lucide-react';
import { COURSE_DAYS } from './constants';

export default function App() {
  const [currentUser, setUser] = useState(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState('home');
  const [selectedDay, setSelectedDay] = useState(() => getCurrentUser()?.currentDay || 1);
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('rbc_dark_mode') === 'true');
  const [noticeBanner] = useState(() => localStorage.getItem('rbc_notice_banner') || '');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('rbc_dark_mode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogout = () => {
    if (window.confirm(t('auth.logoutConfirm'))) {
      setCurrentUser(null);
      setUser(null);
      setActiveTab('home');
    }
  };

  const handleCompleteDay = (day, diaryData, score) => {
    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        const completed = u.completedDays ? [...u.completedDays] : [];
        if (!completed.includes(day)) completed.push(day);

        const newDiaries = { ...(u.diaries || {}), [day]: diaryData };
        const newScores = { ...(u.testScores || {}), [day]: score };
        const nextDay = Math.min(COURSE_DAYS, Math.max(u.currentDay, day + 1));

        return {
          ...u,
          completedDays: completed,
          diaries: newDiaries,
          testScores: newScores,
          currentDay: nextDay
        };
      }
      return u;
    });

    saveStoredUsers(updatedUsers);
    const updatedCurrent = updatedUsers.find((u) => u.id === currentUser.id);
    setCurrentUser(updatedCurrent);
    setUser(updatedCurrent);
    setActiveTab('roadmap');
  };

  const handleMarkPartLearned = (partId) => {
    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        const parts = u.learnedParts ? [...u.learnedParts] : [];
        if (!parts.includes(partId)) parts.push(partId);
        return { ...u, learnedParts: parts };
      }
      return u;
    });

    saveStoredUsers(updatedUsers);
    const updatedCurrent = updatedUsers.find((u) => u.id === currentUser.id);
    setCurrentUser(updatedCurrent);
    setUser(updatedCurrent);
  };

  const handleSignoffDept = (deptId) => {
    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        const currentSignoffs = { ...(u.departmentSignoffs || {}) };
        currentSignoffs[deptId] = !currentSignoffs[deptId];
        return { ...u, departmentSignoffs: currentSignoffs };
      }
      return u;
    });

    saveStoredUsers(updatedUsers);
    const updatedCurrent = updatedUsers.find((u) => u.id === currentUser.id);
    setCurrentUser(updatedCurrent);
    setUser(updatedCurrent);
  };

  const handleOpenPartFromProduct = (partId) => {
    setSelectedPartId(partId);
    setActiveTab('parts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={(u) => { setUser(u); setSelectedDay(u.currentDay || 1); }} />;
  }

  const companyConfig = getCompanyConfig();
  const nextTestDay = currentUser.currentDay <= 7 ? 7 : currentUser.currentDay <= 14 ? 14 : currentUser.currentDay <= 21 ? 21 : COURSE_DAYS;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-24 sm:pb-10 transition-colors">
      {/* Offline banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-white text-xs sm:text-sm font-semibold px-4 py-2 flex items-center justify-center gap-2 text-center">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{t('app.offlineNotice')}</span>
        </div>
      )}

      {/* Main Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        {/* HOME PAGE */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Trainer Notice Banner */}
            {noticeBanner && (
              <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-2xl p-4 flex items-center gap-3 text-sm font-bold text-amber-900 dark:text-amber-200">
                <Bell className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <span>सूचना: {noticeBanner}</span>
              </div>
            )}

            {/* Top Hero Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="inline-block px-3 py-1 bg-blue-50 dark:bg-blue-900/40 text-primary-700 dark:text-blue-300 rounded-full text-xs font-bold mb-2">
                    {currentUser.batch}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {t('home.greeting')}, {currentUser.name}!
                  </h2>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
                    {t('home.dayStatus', { current: currentUser.currentDay })}
                  </p>
                </div>
                <div className="text-right flex-shrink-0 bg-blue-50 dark:bg-blue-900/30 px-3.5 py-2 rounded-xl border border-blue-100 dark:border-blue-800">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">{t('home.progressLabel')}</span>
                  <span className="text-2xl font-black text-primary-700 dark:text-blue-300">
                    {Math.round(((currentUser.completedDays?.length || 0) / COURSE_DAYS) * 100)}%
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-primary-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((currentUser.completedDays?.length || 0) / COURSE_DAYS) * 100)}%` }}
                />
              </div>

              <div className="pt-1 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 px-3 py-1.5 rounded-xl font-bold border border-amber-200 dark:border-amber-800">
                    🔥 {t('home.streakText', { count: currentUser.streak || 1 })}
                  </span>
                  <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl font-bold">
                    📝 अगला टेस्ट: दिन {nextTestDay}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setSelectedDay(currentUser.currentDay);
                    setActiveTab('lesson');
                  }}
                  className="btn-touch px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-sm transition text-sm sm:text-base"
                >
                  {t('home.startTodayBtn')}
                </button>
              </div>
            </div>

            {/* Primary Action Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
              <button
                onClick={() => setActiveTab('products')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border-2 border-primary-500 shadow-md hover:shadow-lg transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow">
                  <Armchair className="w-6 h-6" />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                  सारे चेयर, बेड व ट्रॉली
                </h3>
                <p className="text-xs text-primary-700 dark:text-blue-300 font-semibold">
                  261 मॉडल — फोटो, खूबियाँ व बेचने का तरीका
                </p>
              </button>

              <button
                onClick={() => setActiveTab('parts')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-500 transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-primary-600 dark:text-blue-300 flex items-center justify-center">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
                  कुर्सी मॉडल व पार्ट्स
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  10 मुख्य पार्ट्स, असेंबली व पहचान खेल
                </p>
              </button>

              <button
                onClick={() => setActiveTab('roadmap')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-500 transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
                  28-दिन का रोडमैप
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  सभी 28 दिनों के पाठ, क्विज़ व डायरी
                </p>
              </button>

              <button
                onClick={() => setActiveTab('departments')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-500 transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
                  कंपनी के 9 विभाग
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ऑर्डर का सफर और प्रैक्टिकल ट्रेनिंग
                </p>
              </button>

              <button
                onClick={() => setActiveTab('scripts')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-500 transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
                  कॉल व समस्या हल
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  कॉल स्क्रिप्ट, आपत्ति जवाब व वीडियो हल
                </p>
              </button>

              <button
                onClick={() => setActiveTab('report')}
                className="text-left bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-500 transition space-y-2"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
                  प्रगति व सर्टिफिकेट
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  अपना स्कोर देखें और सर्टिफिकेट पाएं
                </p>
              </button>
            </div>

            {/* Company Info Summary Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">
                कंपनी की मुख्य जानकारी ({companyConfig.companyName})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <p>• <strong>संस्थापक:</strong> {companyConfig.founder}</p>
                <p>• <strong>शुरुआत वर्ष:</strong> {companyConfig.startedYear}</p>
                <p>• <strong>शहर / फैक्ट्री:</strong> {companyConfig.factoryLocation}</p>
                <p>• <strong>डिस्काउंट नियम:</strong> {companyConfig.discountRule}</p>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS SHOWCASE */}
        {activeTab === 'products' && (
          <ProductsShowcase onOpenPart={handleOpenPartFromProduct} />
        )}

        {/* ROADMAP */}
        {activeTab === 'roadmap' && (
          <Roadmap
            currentUser={currentUser}
            onSelectDay={(d) => {
              setSelectedDay(d);
              setActiveTab('lesson');
            }}
          />
        )}

        {/* DAILY LESSON */}
        {activeTab === 'lesson' && (
          <DailyLesson
            key={selectedDay}
            dayNumber={selectedDay}
            currentUser={currentUser}
            onCompleteDay={handleCompleteDay}
            onBackToRoadmap={() => setActiveTab('roadmap')}
          />
        )}

        {/* PARTS SECTION */}
        {activeTab === 'parts' && (
          <PartsSection
            key={selectedPartId || 'parts-default'}
            currentUser={currentUser}
            onMarkPartLearned={handleMarkPartLearned}
            initialPartId={selectedPartId}
          />
        )}

        {/* DEPARTMENTS */}
        {activeTab === 'departments' && (
          <DepartmentsTracker
            currentUser={currentUser}
            onSignoffDept={handleSignoffDept}
          />
        )}

        {/* SCRIPTS & PROBLEMS */}
        {activeTab === 'scripts' && <ScriptsAndProblems />}

        {/* PROGRESS REPORT & CERTIFICATE */}
        {activeTab === 'report' && <ProgressReport currentUser={currentUser} />}

        {/* TRAINER & ADMIN */}
        {(activeTab === 'trainer' || activeTab === 'admin') && (
          <TrainerAdminPortal currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}
