import React, { useState } from 'react';
import { getStoredUsers, saveStoredUsers, getCompanyConfig, saveCompanyConfig } from '../utils/storage';
import { Users, Shield, Save, Check, UserPlus, Bell, MessageSquare } from 'lucide-react';
import { COURSE_DAYS } from '../constants';

export default function TrainerAdminPortal({ currentUser }) {
  const [users, setUsers] = useState(getStoredUsers());
  const [companyConfig, setConfig] = useState(getCompanyConfig());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // New Learner Form (Admin)
  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newPassword, setNewPassword] = useState('1234');

  // Notice Form (Trainer/Admin)
  const [noticeText, setNoticeText] = useState(() => localStorage.getItem('rbc_notice_banner') || '');

  // Selected learner for diary inspection
  const [inspectLearnerId, setInspectLearnerId] = useState(null);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleUnlockNextDay = (userId) => {
    const updated = users.map(u => {
      if (u.id === userId && u.currentDay < COURSE_DAYS) {
        return { ...u, currentDay: u.currentDay + 1 };
      }
      return u;
    });
    setUsers(updated);
    saveStoredUsers(updated);
    showToast('अगला दिन सफलतापूर्वक खोल दिया गया है।');
  };

  const handleResetQuiz = (userId, day) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        const scores = { ...(u.testScores || {}) };
        delete scores[day];
        return { ...u, testScores: scores };
      }
      return u;
    });
    setUsers(updated);
    saveStoredUsers(updated);
    showToast(`दिन ${day} का टेस्ट रीसेट कर दिया गया है।`);
  };

  const handleAddLearner = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newMobile.trim()) return;
    if (users.some(u => u.mobile === newMobile.trim())) {
      showToast('यह मोबाइल नंबर पहले से दर्ज है।');
      return;
    }
    const newUser = {
      id: `user_${Date.now()}`,
      mobile: newMobile.trim(),
      password: newPassword.trim() || '1234',
      name: newName.trim(),
      role: 'learner',
      batch: 'बैच नवम्बर 2026',
      currentDay: 1,
      streak: 1,
      completedDays: [],
      testScores: {},
      diaries: {},
      learnedParts: [],
      departmentSignoffs: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 9: false }
    };
    const updated = [...users, newUser];
    setUsers(updated);
    saveStoredUsers(updated);
    setNewName('');
    setNewMobile('');
    showToast('नया शिक्षार्थी जोड़ दिया गया है।');
  };

  const handleSaveNotice = () => {
    localStorage.setItem('rbc_notice_banner', noticeText.trim());
    showToast('सूचना सभी शिक्षार्थियों के लिए भेज दी गई है।');
  };

  const handleDeptChange = (deptId, field, value) => {
    const updatedDepts = companyConfig.departments.map(d =>
      d.id === deptId ? { ...d, [field]: value } : d
    );
    setConfig({ ...companyConfig, departments: updatedDepts });
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    saveCompanyConfig(companyConfig);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const inspectedLearner = users.find(u => u.id === inspectLearnerId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
        <span className="text-xs font-extrabold text-primary-600 dark:text-blue-400">
          प्रबंधन पोर्टल
        </span>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          ट्रेनर व एडमिन कंट्रोल पैनल
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          यहाँ से नए सेल्सपर्सन के दिन खोलें, उनकी डायरी देखें और कंपनी के नियम व विभाग अपडेट करें।
        </p>
        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            ✓ {statusMsg}
          </div>
        )}
      </div>

      {/* 1. Trainer: Send Notice */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-500" />
          सभी शिक्षार्थियों को सूचना भेजें
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={noticeText}
            onChange={(e) => setNoticeText(e.target.value)}
            placeholder="जैसे: आज शाम 5 बजे सभी का लाइव कॉल अभ्यास होगा..."
            className="flex-1 p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
          />
          <button
            onClick={handleSaveNotice}
            className="btn-touch px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs shadow"
          >
            सूचना भेजें
          </button>
        </div>
      </div>

      {/* 2. Trainer: Learner Batch Management */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-600" />
          सेल्सपर्सन बैच प्रगति व नियंत्रण
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 text-xs font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-3">नाम / मोबाइल</th>
                <th className="p-3">मौजूदा दिन</th>
                <th className="p-3">पूरे दिन</th>
                <th className="p-3">पार्ट्स</th>
                <th className="p-3">कार्यवाही</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {users.filter(u => u.role === 'learner').map((l) => (
                <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-3">
                    <p className="font-bold text-slate-800 dark:text-white">{l.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{l.mobile}</p>
                  </td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 bg-blue-100 text-primary-800 font-bold rounded-lg text-xs">
                      दिन {l.currentDay}
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">
                    {l.completedDays?.length || 0} / {COURSE_DAYS}
                  </td>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">
                    {l.learnedParts?.length || 0} / 10
                  </td>
                  <td className="p-3 flex flex-wrap gap-1.5">
                    <button
                      onClick={() => handleUnlockNextDay(l.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm"
                    >
                      अगला दिन खोलें
                    </button>
                    <button
                      onClick={() => handleResetQuiz(l.id, l.currentDay)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-sm"
                    >
                      टेस्ट रीसेट
                    </button>
                    <button
                      onClick={() => setInspectLearnerId(inspectLearnerId === l.id ? null : l.id)}
                      className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-800 dark:text-white font-bold text-xs rounded-lg"
                    >
                      डायरी देखें
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Diary Inspection Panel */}
        {inspectedLearner && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-primary-600" />
              {inspectedLearner.name} की डायरी:
            </h3>
            {Object.keys(inspectedLearner.diaries || {}).length === 0 ? (
              <p className="text-xs text-slate-500">अभी कोई डायरी नहीं लिखी गई है।</p>
            ) : (
              Object.entries(inspectedLearner.diaries).map(([dNum, entry]) => (
                <div key={dNum} className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <span className="font-bold text-primary-700 dark:text-blue-300">दिन {dNum}:</span>
                  <p className="text-slate-700 dark:text-slate-200"><strong>सीखा:</strong> {entry.learned || '-'}</p>
                  <p className="text-slate-600 dark:text-slate-300"><strong>सवाल:</strong> {entry.doubt || '-'}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 3. Admin: Add New Learner */}
      {currentUser.role === 'admin' && (
        <form onSubmit={handleAddLearner} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            नया शिक्षार्थी (सेल्सपर्सन) जोड़ें
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="पूरा नाम"
              required
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            />
            <input
              type="tel"
              value={newMobile}
              onChange={(e) => setNewMobile(e.target.value)}
              placeholder="10 अंकों का मोबाइल नंबर"
              required
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="पासवर्ड (जैसे 1234)"
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="btn-touch px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow"
          >
            शिक्षार्थी जोड़ें
          </button>
        </form>
      )}

      {/* 4. Admin: Editable Company Details & 9 Departments */}
      {currentUser.role === 'admin' && (
        <form onSubmit={handleSaveConfig} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-600" />
              कंपनी जानकारी, नीति और 9 विभाग संपादित करें
            </h2>
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                <Check className="w-4 h-4" /> सेव हो गया!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">संस्थापक / मालिक का नाम:</label>
              <input
                type="text"
                value={companyConfig.founder}
                onChange={(e) => setConfig({ ...companyConfig, founder: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">शुरुआत का वर्ष:</label>
              <input
                type="text"
                value={companyConfig.startedYear}
                onChange={(e) => setConfig({ ...companyConfig, startedYear: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">फैक्ट्री / शोरूम शहर:</label>
              <input
                type="text"
                value={companyConfig.factoryLocation}
                onChange={(e) => setConfig({ ...companyConfig, factoryLocation: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">सप्लाई के राज्य:</label>
              <input
                type="text"
                value={companyConfig.supplyStates}
                onChange={(e) => setConfig({ ...companyConfig, supplyStates: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">कंपनी का लक्ष्य व भविष्य योजना:</label>
              <input
                type="text"
                value={companyConfig.vision}
                onChange={(e) => setConfig({ ...companyConfig, vision: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">वारंटी नीति:</label>
              <input
                type="text"
                value={companyConfig.warrantyPolicy}
                onChange={(e) => setConfig({ ...companyConfig, warrantyPolicy: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">डिस्काउंट नियम:</label>
              <input
                type="text"
                value={companyConfig.discountRule}
                onChange={(e) => setConfig({ ...companyConfig, discountRule: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* 9 Editable Department Names */}
          <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">9 विभागों के नाम व प्रमुख बदलें:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {companyConfig.departments.map((d) => (
                <div key={d.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 flex gap-2 items-center text-xs">
                  <span className="font-black text-primary-700 w-5">{d.id}.</span>
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => handleDeptChange(d.id, 'name', e.target.value)}
                    className="flex-1 p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={d.head}
                    onChange={(e) => handleDeptChange(d.id, 'head', e.target.value)}
                    placeholder="प्रमुख"
                    className="w-28 p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-touch px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow transition text-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> सभी बदलाव सेव करें
          </button>
        </form>
      )}
    </div>
  );
}
