import React, { useState } from 'react';
import { getCompanyConfig } from '../utils/storage';
import {
  Building2, CheckCircle2, Clock, GitCommit, Palette, Hammer,
  ShieldCheck, Warehouse, PackageCheck, PhoneForwarded, ReceiptText,
  Headphones, Megaphone, AlertTriangle, Lightbulb, MessageSquarePlus,
  ChevronDown, ChevronUp
} from 'lucide-react';

export default function DepartmentsTracker({ currentUser, onSignoffDept }) {
  const config = getCompanyConfig();
  const signoffs = currentUser.departmentSignoffs || {};
  const [expandedDeptId, setExpandedDeptId] = useState(1);
  const [diaryNotes, setDiaryNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(`rbc_dept_notes_${currentUser.id}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [savedNoticeId, setSavedNoticeId] = useState(null);

  const deptMeta = {
    1: {
      icon: Palette,
      color: 'bg-purple-500 text-white',
      timing: '2 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'सैलून चेयर, शैम्पू स्टेशन और बेड के कंप्यूटर मॉडल बनाना, ग्राहकों के लिए रंग व नाप तय करना और लोहे-लकड़ी की लेजर कटिंग के सांचे तैयार करना।',
      salesConnection: 'यदि कोई ग्राहक किसी विशेष रंग या सैलून की कम जगह के लिए अलग साइज मांगता है, तो सेल्सपर्सन डिज़ाइन टीम से पक्का करता है कि यह संभव है या नहीं।',
      salesActionPoints: [
        'सैलून की जगह का नाप पूछकर डिज़ाइन टीम से नक्शा बनवाएं।',
        'ग्राहक को फैब्रिक शेड कार्ड दिखाकर डिज़ाइन टीम को सही कलर कोड भेजें।',
        'असाधारण साइज का ऑर्डर बिना डिज़ाइन प्रमुख की सहमति के कभी पक्का न करें।'
      ],
      commonMistakes: 'ग्राहक को बिना डिज़ाइन टीम से पूछे कह देना कि "हाँ सर, कुर्सी की चौड़ाई छोटी कर देंगे"। ऐसा करने पर मोल्डेड फोम फिट नहीं बैठता।',
      realExample: 'जब एक लक्ज़री सैलून से कस्टम गोल्डन चेयर्स की पूछताछ आई, तो डिज़ाइन टीम ने तुरंत मॉडल चित्र बनाकर ग्राहक को भेजा, जिससे डील पक्की हो गई।'
    },
    2: {
      icon: Hammer,
      color: 'bg-orange-500 text-white',
      timing: '3 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'हैवी एमएस पाइप कटिंग, मजबूत वेल्डिंग, पाइप मोड़ना, 40-डेंसिटी मोल्डेड फोम लगाना और प्रीमियम लेदरेट की डबल सिलाई करना।',
      salesConnection: 'प्रोडक्शन ही आपकी बेची हुई कुर्सी को असल रूप देता है। सेल्सपर्सन को पता होना चाहिए कि कुर्सी बनने में कितने दिन लगते हैं ताकि ग्राहक को सही समय दिया जा सके।',
      salesActionPoints: [
        'ग्राहक को हमेशा प्रोडक्शन टीम से पूछकर ही पक्का समय बताएं।',
        'ग्राहक को फैक्ट्री में बनते हुए माल का छोटा वीडियो भेजें ताकि उसका भरोसा और बढ़े।'
      ],
      commonMistakes: 'ग्राहक को खुश करने के लिए 1 दिन में नया मॉडल तैयार करने का झूठा वादा करना। जल्दबाजी में काम कमजोर रह सकता है।',
      realExample: 'डिज़ाइन पक्का होते ही प्रोडक्शन टीम ने एमएस फ्रेम काटा, वेल्ड किया और मोल्डेड फोम चढ़ाकर लेदरेट सिल दिया।'
    },
    3: {
      icon: ShieldCheck,
      color: 'bg-emerald-500 text-white',
      timing: '2 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'प्रत्येक कुर्सी की 10-कदम कठोर जांच: हाइड्रोलिक जैक पर भारी लोड टेस्ट, बैकरेस्ट का स्मूथ झुकना, क्रोम पर बिना खरोंच और सिलाई की मजबूती।',
      salesConnection: 'यह विभाग आपकी साख बचाता है। अगर क्वालिटी जांच पास है, तो ग्राहक कभी शिकायत नहीं करेगा और नए ग्राहक भी भेजेगा।',
      salesActionPoints: [
        'हर कुर्सी पर क्वालिटी पास का टैग लगा होना ज़रूरी है।',
        'माल भेजने से पहले जांच के समय की फ़ोटो ग्राहक को व्हाट्सएप पर भेजें।'
      ],
      commonMistakes: 'जल्दी डिलीवरी के चक्कर में बिना क्वालिटी जांच कराए माल बाहर भेज देना।',
      realExample: 'क्वालिटी जांच अधिकारी ने कुर्सी पर कई बार जैक चलाकर देखा, बैकरेस्ट का लॉक चेक किया, फिर पास का टैग लगाया।'
    },
    4: {
      icon: Warehouse,
      color: 'bg-blue-500 text-white',
      timing: '1.5 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'कच्चे माल (पंप, थाला, गैस स्प्रिंग, बेस, कवर) और तैयार फर्नीचर का व्यवस्थित स्टॉक रखना।',
      salesConnection: 'सेल्सपर्सन को तुरंत पता होना चाहिए कि कौन सा मॉडल तैयार स्टॉक में है, ताकि तुरंत माल चाहने वाले ग्राहक को उसी दिन ऑर्डर पक्का किया जा सके।',
      salesActionPoints: [
        'हर सुबह 10 बजे स्टोर का तैयार स्टॉक रजिस्टर चेक करें।',
        'जो माल तैयार है, उसे ग्राहक को बताकर तुरंत ऑर्डर फाइनल करें।'
      ],
      commonMistakes: 'स्टोर में स्टॉक देखे बिना ग्राहक से कह देना कि "माल आज ही निकल जाएगा"।',
      realExample: 'क्वालिटी पास होने के बाद कुर्सी को सुरक्षित स्टोर में रखा गया और स्टॉक रजिस्टर में दर्ज किया गया।'
    },
    5: {
      icon: PackageCheck,
      color: 'bg-amber-600 text-white',
      timing: '2 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: '7-लेयर बबल रैपिंग, कोनों पर सुरक्षा फोम, भारी कार्टन बॉक्स पैकिंग और सुरक्षित ट्रांसपोर्ट बुकिंग।',
      salesConnection: 'सैलून फर्नीचर दूर-दराज के शहरों में जाता है। सुरक्षित पैकिंग ही तय करती है कि बिना किसी खरोंच के ग्राहक तक सामान पहुंचे।',
      salesActionPoints: [
        'पैकिंग होते ही पार्सल की फ़ोटो खींचकर ग्राहक को भेजें।',
        'ट्रांसपोर्ट की बिल्टी और गाड़ी नंबर उसी शाम ग्राहक को व्हाट्सएप करें।'
      ],
      commonMistakes: 'अधूरी पैकिंग करवाना। ट्रांसपोर्ट में थोड़ा सा भी क्रोम छिलने पर ग्राहक नाराज़ हो सकता है।',
      realExample: 'कुर्सी के चारों कोनों पर सुरक्षा फोम लगाकर 7 लेयर बबल रैप व कार्टन में पैक करके ट्रांसपोर्ट की गाड़ी में लोड किया गया।'
    },
    6: {
      icon: PhoneForwarded,
      color: 'bg-rose-500 text-white',
      timing: 'दैनिक निरंतर कार्य',
      whatWeDo: 'इंडियामार्ट, इंस्टाग्राम व फोन से आई लीड्स को 15 मिनट में कॉल करना, ग्राहक की ज़रूरत समझकर सही मॉडल सुझाना और कोटेशन भेजना।',
      salesConnection: 'सेल्स कंपनी का दिल है। सेल्स से ही फैक्ट्री के बाकी 8 विभागों को काम मिलता है।',
      salesActionPoints: [
        '15 मिनट के अंदर हॉट लीड को कॉल करें।',
        'हर दिन अपनी डायरी में सभी कॉल और फॉलो-अप दर्ज करें।'
      ],
      commonMistakes: 'लीड मिलने के 2 दिन बाद कॉल करना या बिना ज़रूरत समझे सिर्फ महंगा सामान थोपना।',
      realExample: 'सेल्सपर्सन ने इंडियामार्ट की लीड को 8 मिनट में कॉल किया, वीडियो डेमो दिखाया और एडवांस लेकर ऑर्डर बुक किया।'
    },
    7: {
      icon: ReceiptText,
      color: 'bg-emerald-600 text-white',
      timing: '1.5 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'एडवांस पेमेंट की पुष्टि, जीएसटी पक्का बिल बनाना और बाकी पेमेंट का हिसाब रखना।',
      salesConnection: 'बिना अकाउंट्स की मंजूरी के फैक्ट्री से कोई सामान बाहर नहीं जा सकता। सेल्सपर्सन को कंपनी के सही बैंक खाते की जानकारी होनी चाहिए।',
      salesActionPoints: [
        'ग्राहक को हमेशा कंपनी के अधिकृत बैंक खाते का विवरण ही भेजें।',
        'पेमेंट का स्क्रीनशॉट मिलते ही अकाउंट्स विभाग से उसकी पुष्टि कराएं।'
      ],
      commonMistakes: 'बिना एडवांस पेमेंट की पुष्टि के फैक्ट्री में माल बनाने के लिए कह देना।',
      realExample: 'अकाउंट्स टीम ने एडवांस पेमेंट बैंक खाते में चेक किया और तुरंत पक्का बिल बनाकर डिस्पैच को हरी झंडी दी।'
    },
    8: {
      icon: Headphones,
      color: 'bg-teal-500 text-white',
      timing: '2 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'सामान पहुंचने के बाद हालचाल पूछना, वीडियो कॉल पर फिटिंग में मदद करना और वारंटी के अनुसार समस्या सुलझाना।',
      salesConnection: 'एक संतुष्ट ग्राहक अपने सैलून के दूसरे साथियों में आपकी तारीफ करता है और नए ग्राहक भेजता है।',
      salesActionPoints: [
        'डिलीवरी के 2 दिन के अंदर ग्राहक को फोन करके हालचाल पूछें।',
        'यदि कोई तकनीकी दिक्कत आए तो तुरंत वीडियो हल भेजें।'
      ],
      commonMistakes: 'सामान बिकने के बाद ग्राहक का फोन न उठाना। यह कंपनी की छवि खराब करता है।',
      realExample: 'कुर्सी पहुंचने पर सैलून वाले को हेडरेस्ट लॉक लगाने में दिक्कत आई, तो सर्विस टीम ने वीडियो कॉल पर 2 मिनट में लगवा दिया।'
    },
    9: {
      icon: Megaphone,
      color: 'bg-indigo-500 text-white',
      timing: '1.5 घंटे की व्यावहारिक ट्रेनिंग',
      whatWeDo: 'सोशल मीडिया, इंडियामार्ट और सैलून प्रदर्शनियों के जरिए पूरे देश से नई पूछताछ और लीड्स लाना।',
      salesConnection: 'मार्केटिंग टीम नई लीड्स लाती है और सेल्स टीम उन्हें ऑर्डर में बदलती है।',
      salesActionPoints: [
        'मार्केटिंग द्वारा बनाए गए नए वीडियो अपने व्हाट्सएप पर लगाएं।',
        'ग्राहक सबसे ज्यादा क्या मांग रहे हैं, यह मार्केटिंग टीम को बताएं।'
      ],
      commonMistakes: 'मार्केटिंग से आई लीड्स पर समय से कॉल न करना।',
      realExample: 'इंस्टाग्राम पर कुर्सी का वीडियो डालने से कई सैलून मालिकों ने संपर्क किया और नए ऑर्डर पक्के हुए।'
    }
  };

  const handleSaveDiary = (deptId) => {
    localStorage.setItem(`rbc_dept_notes_${currentUser.id}`, JSON.stringify(diaryNotes));
    setSavedNoticeId(deptId);
    setTimeout(() => setSavedNoticeId(null), 2500);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 text-blue-300 font-extrabold rounded-full text-xs border border-blue-400/30">
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              कंपनी कैसे काम करती है
            </span>
            <h1 className="text-2xl sm:text-3xl font-black mt-2">
              कंपनी के 9 डिपार्टमेंट - काम सीखें
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              फैक्ट्री में कुर्सी कैसे बनती है, कहाँ चेक होती है और कस्टमर तक कैसे पहुँचती है — सब कुछ यहाँ देखें।
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-center min-w-[140px]">
            <span className="text-[11px] font-bold text-blue-200 block">कितना हुआ</span>
            <span className="text-2xl font-black text-amber-300">
              {Object.values(signoffs).filter(Boolean).length} / {config.departments.length}
            </span>
            <span className="text-[11px] text-slate-300 block mt-0.5">डिपार्टमेंट पूरे</span>
          </div>
        </div>

        {/* Visual Flow Chart */}
        <div className="bg-black/30 rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3">
          <h3 className="font-black text-xs sm:text-sm text-amber-300 flex items-center gap-2">
            <GitCommit className="w-4 h-4 text-amber-400" />
            ऑर्डर का पूरा सफर (एक डिपार्टमेंट से दूसरे तक):
          </h3>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 text-center">
            {[
              { num: 1, name: 'मार्केटिंग', sub: 'नई लीड' },
              { num: 2, name: 'सेल्स', sub: 'कॉल और डील' },
              { num: 3, name: 'अकाउंट्स', sub: 'एडवांस बिल' },
              { num: 4, name: 'डिज़ाइन', sub: 'डिज़ाइन व कलर' },
              { num: 5, name: 'प्रोडक्शन', sub: 'माल बनना' },
              { num: 6, name: 'क्वालिटी', sub: '10 चेक' },
              { num: 7, name: 'स्टोर', sub: 'स्टॉक' },
              { num: 8, name: 'डिस्पैच', sub: 'पैकिंग' },
              { num: 9, name: 'सर्विस', sub: 'कस्टमर मदद' },
            ].map((step, idx) => (
              <div
                key={idx}
                className="bg-white/10 p-2 rounded-xl border border-white/10 flex flex-col justify-between"
              >
                <span className="text-[10px] font-extrabold text-blue-300 block">
                  कदम {step.num}
                </span>
                <p className="font-black text-xs text-white leading-tight mt-0.5">
                  {step.name}
                </p>
                <span className="text-[10px] text-slate-300 mt-1 block truncate">
                  {step.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 9 Departments Cards */}
      <div className="space-y-4">
        {config.departments.map((dept) => {
          const meta = deptMeta[dept.id] || deptMeta[1];
          const Icon = meta.icon;
          const isSigned = !!signoffs[dept.id];
          const isExpanded = expandedDeptId === dept.id;

          return (
            <div
              key={dept.id}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isExpanded
                  ? 'bg-white dark:bg-slate-800 border-primary-500 shadow-lg ring-2 ring-primary-500/10'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm'
              }`}
            >
              {/* Header Row */}
              <div
                onClick={() => setExpandedDeptId(isExpanded ? null : dept.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none gap-2"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black shadow-md ${meta.color} flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-black px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 rounded-md">
                        विभाग {dept.id}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold truncate">
                        प्रमुख: {dept.head}
                      </span>
                    </div>
                    <h3 className="font-black text-slate-800 dark:text-white text-base sm:text-lg mt-0.5 truncate">
                      {dept.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
                      isSigned
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-amber-50 text-amber-700 border-amber-300'
                    }`}
                  >
                    {isSigned ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> पूरा ✓
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-amber-600" /> बाकी है
                      </>
                    )}
                  </span>
                  <div className="p-1 text-slate-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="p-5 sm:p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200">
                    ⏱️ {meta.timing}
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                    <h4 className="text-xs font-extrabold text-primary-700 dark:text-blue-300">
                      1. यह विभाग क्या काम करता है?
                    </h4>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                      {meta.whatWeDo}
                    </p>
                  </div>

                  <div className="bg-blue-50/70 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200 dark:border-blue-800 space-y-1">
                    <h4 className="text-xs font-extrabold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                      <PhoneForwarded className="w-3.5 h-3.5 text-primary-600" />
                      2. यह विभाग सेल्स से कैसे जुड़ा है?
                    </h4>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                      {meta.salesConnection}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      3. सेल्सपर्सन को क्या पूछना या बताना चाहिए?
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">
                      {meta.salesActionPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-600 mt-2 flex-shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-50/70 dark:bg-red-900/20 p-4 rounded-xl border border-red-200 dark:border-red-800 space-y-1">
                    <h4 className="text-xs font-extrabold text-red-800 dark:text-red-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      4. सामान्य गलती जिससे बचना चाहिए:
                    </h4>
                    <p className="text-sm font-medium text-red-950 dark:text-red-100 leading-relaxed">
                      {meta.commonMistakes}
                    </p>
                  </div>

                  <div className="bg-emerald-50/70 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-1">
                    <h4 className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                      5. असली ऑर्डर उदाहरण:
                    </h4>
                    <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-100 leading-relaxed">
                      {meta.realExample}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <MessageSquarePlus className="w-4 h-4 text-primary-600" />
                      "आज मैंने इस विभाग में क्या सीखा?"
                    </h4>
                    <textarea
                      value={diaryNotes[dept.id] || ''}
                      onChange={(e) => setDiaryNotes({ ...diaryNotes, [dept.id]: e.target.value })}
                      placeholder="इस विभाग में आपने जो सीखा वह यहाँ लिखें..."
                      rows={3}
                      className="w-full p-3 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 font-medium"
                    />

                    {savedNoticeId === dept.id && (
                      <p className="text-xs font-bold text-emerald-600">
                        ✓ आपका नोट सेव हो गया है!
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                      <button
                        onClick={() => handleSaveDiary(dept.id)}
                        className="btn-touch w-full sm:w-auto px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-100 text-xs font-bold rounded-xl transition"
                      >
                        अनुभव सेव करें
                      </button>

                      <button
                        onClick={() => onSignoffDept(dept.id)}
                        className={`btn-touch w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 shadow-sm ${
                          isSigned
                            ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isSigned ? 'साइन-ऑफ वापस लें' : 'प्रशिक्षण पूरा हुआ (साइन-ऑफ)'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
