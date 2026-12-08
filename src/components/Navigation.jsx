import React, { useState } from 'react';
import { t } from '../utils/i18n';
import {
  Home, Armchair, Calendar, Layers, Building2,
  PhoneCall, Award, User, LogOut, Menu, X, Sun, Moon
} from 'lucide-react';

export default function Navigation({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  darkMode,
  setDarkMode
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allTabs = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'products', label: 'सभी उत्पाद', icon: Armchair },
    { id: 'roadmap', label: t('nav.roadmap'), icon: Calendar },
    { id: 'parts', label: t('nav.parts'), icon: Layers },
    { id: 'departments', label: t('nav.departments'), icon: Building2 },
    { id: 'scripts', label: t('nav.scripts'), icon: PhoneCall },
    { id: 'report', label: t('nav.report'), icon: Award },
  ];

  if (currentUser?.role === 'trainer' || currentUser?.role === 'admin') {
    allTabs.push({ id: 'trainer', label: t('nav.trainer'), icon: User });
  }

  const mobilePrimary = allTabs.slice(0, 4);
  const mobileSecondary = allTabs.slice(4);

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Armchair className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base leading-tight truncate">
              {t('app.name')}
            </h1>
            <p className="text-xs text-primary-600 dark:text-blue-400 font-semibold truncate">
              {currentUser?.name} ({currentUser?.role === 'learner' ? 'शिक्षार्थी' : currentUser?.role === 'trainer' ? 'ट्रेनर' : 'एडमिन'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Logout */}
          <button
            onClick={onLogout}
            className="btn-touch px-3 py-1.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 text-xs sm:text-sm font-bold transition flex items-center gap-1.5"
            title={t('nav.logout')}
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around items-center px-1 py-1 shadow-lg">
        {mobilePrimary.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleNavClick(tab.id)}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-lg transition btn-touch ${
                isActive ? 'text-primary-600 dark:text-blue-400 font-bold' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
            <span className="w-full min-w-0 truncate text-[10px] sm:text-[11px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        {/* 5th Button: More Menu Drawer */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 rounded-lg transition btn-touch ${
            mobileMenuOpen || mobileSecondary.some(t => t.id === activeTab)
              ? 'text-primary-600 dark:text-blue-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          <span className="w-full min-w-0 truncate text-[10px] sm:text-[11px] mt-0.5">सभी मेनू</span>
        </button>
      </nav>

      {/* Mobile Slide-Up More Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-16 left-0 right-0 bg-white dark:bg-slate-800 rounded-t-3xl p-5 border-t border-slate-200 dark:border-slate-700 shadow-2xl space-y-3"
          >
            <p className="text-xs font-black text-slate-500 dark:text-slate-400 px-1">
              अन्य सभी सेक्शन:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileSecondary.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleNavClick(tab.id)}
                    className={`btn-touch p-3 rounded-xl border flex items-center gap-2.5 text-sm font-bold transition ${
                      isActive
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Navigation Bar */}
      <nav className="hidden sm:flex bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-2 gap-2 overflow-x-auto">
        {allTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleNavClick(tab.id)}
              className={`btn-touch flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition whitespace-nowrap ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-primary-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
