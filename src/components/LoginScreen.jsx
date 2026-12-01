import React, { useState } from 'react';
import { t } from '../utils/i18n';
import { getStoredUsers, setCurrentUser } from '../utils/storage';
import { Phone, Lock, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';

export default function LoginScreen({ onLoginSuccess }) {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setError('');

    const users = getStoredUsers();
    const foundUser = users.find(u => u.mobile.trim() === mobile.trim() && u.password.trim() === password.trim());

    if (foundUser) {
      setCurrentUser(foundUser);
      onLoginSuccess(foundUser);
    } else {
      setError(t('auth.loginError'));
    }
  };

  const handleDemoFill = (demoMobile, demoPass) => {
    setMobile(demoMobile);
    setPassword(demoPass);
    setError('');
    
    // Auto login for quick testing
    const users = getStoredUsers();
    const foundUser = users.find(u => u.mobile === demoMobile && u.password === demoPass);
    if (foundUser) {
      setCurrentUser(foundUser);
      onLoginSuccess(foundUser);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-slate-900 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-blue-100 rounded-full text-primary-600 mb-1">
            <ShieldCheck className="w-10 h-10 text-primary-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            {t('app.name')}
          </h1>
          <p className="text-primary-600 font-semibold text-sm sm:text-base">
            {t('app.subname')}
          </p>
          <p className="text-xs text-slate-500">
            {t('app.tagline')}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.mobileLabel')}
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder={t('auth.mobilePlaceholder')}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.passwordLabel')}
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 text-base"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-touch bg-primary-600 hover:bg-primary-700 active:scale-98 text-white font-bold rounded-xl shadow-lg transition duration-150 text-lg"
          >
            {t('auth.loginBtn')}
          </button>
        </form>

        {/* Demo Accounts Quick Selection */}
        <div className="border-t border-slate-200 pt-4 space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
            {t('auth.demoAccountsTitle')}
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => handleDemoFill('9876543210', '1234')}
              className="text-left p-2.5 rounded-lg border border-slate-200 hover:bg-blue-50 hover:border-blue-300 transition text-xs font-medium text-slate-700 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-primary-600" />
                {t('auth.demoLearner')}
              </span>
              <span className="text-primary-600 font-bold">लॉगिन</span>
            </button>

            <button
              onClick={() => handleDemoFill('9876543220', '1234')}
              className="text-left p-2.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-300 transition text-xs font-medium text-slate-700 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-amber-600" />
                {t('auth.demoTrainer')}
              </span>
              <span className="text-amber-600 font-bold">लॉगिन</span>
            </button>

            <button
              onClick={() => handleDemoFill('9876543200', '1234')}
              className="text-left p-2.5 rounded-lg border border-slate-200 hover:bg-purple-50 hover:border-purple-300 transition text-xs font-medium text-slate-700 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-purple-600" />
                {t('auth.demoAdmin')}
              </span>
              <span className="text-purple-600 font-bold">लॉगिन</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
