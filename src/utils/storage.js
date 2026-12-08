// Initial Mock Data and Storage Helpers
export const INITIAL_USERS = [
  {
    id: 'user_1',
    mobile: '9876543210',
    password: '1234',
    name: 'राहुल शर्मा',
    role: 'learner',
    batch: 'बैच नवम्बर 2026',
    currentDay: 1,
    streak: 3,
    completedDays: [],
    testScores: {},
    diaries: {},
    learnedParts: ['part_1', 'part_2'],
    departmentSignoffs: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 9: false }
  },
  {
    id: 'user_2',
    mobile: '9876543211',
    password: '1234',
    name: 'पूजा वर्मा',
    role: 'learner',
    batch: 'बैच नवम्बर 2026',
    currentDay: 2,
    streak: 5,
    completedDays: [1],
    testScores: { 1: 100 },
    diaries: { 1: { learned: 'कंपनी के नियम और समय का महत्व समझा।', doubt: 'कोई नहीं' } },
    learnedParts: ['part_1', 'part_2', 'part_3'],
    departmentSignoffs: { 1: true, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 9: false }
  },
  {
    id: 'user_trainer',
    mobile: '9876543220',
    password: '1234',
    name: 'अमित सिंह (सेल्स मैनेजर)',
    role: 'trainer',
    batch: 'समस्त बैच',
    currentDay: 28,
    streak: 28
  },
  {
    id: 'user_admin',
    mobile: '9876543200',
    password: '1234',
    name: 'मालिक / एडमिन',
    role: 'admin',
    batch: 'प्रशासन',
    currentDay: 28,
    streak: 28
  }
];

export const INITIAL_COMPANY_CONFIG = {
  companyName: 'RBC सैलून फर्नीचर',
  founder: '[पुष्टि बाकी]',
  startedYear: '[पुष्टि बाकी]',
  factoryLocation: '[पुष्टि बाकी]',
  supplyStates: '[पुष्टि बाकी]',
  mission: '[पुष्टि बाकी]',
  vision: '[पुष्टि बाकी]',
  futurePlan: '[पुष्टि बाकी]',
  warrantyPolicy: 'पंप वारंटी: [पुष्टि बाकी], स्ट्रक्चर वारंटी: [पुष्टि बाकी]',
  discountRule: 'सेल्सपर्सन अधिकतम [पुष्टि बाकी]% डिस्काउंट दे सकते हैं। इससे अधिक पर मैनेजर की मंज़ूरी आवश्यक है।',
  departments: [
    { id: 1, name: 'डिज़ाइन विभाग', head: 'सुरेश कुमार', role: 'कुर्सी का 3D डिज़ाइन व ढांचा तय करना' },
    { id: 2, name: 'प्रोडक्शन विभाग', head: 'राजेश पाल', role: 'वेल्डिंग, फोम कटिंग व सिलाई का निर्माण' },
    { id: 3, name: 'क्वालिटी चेक विभाग', head: 'दिनेश शर्मा', role: 'मजबूती, फिनिशिंग और हाइड्रोलिक जैक की 10 जांचें' },
    { id: 4, name: 'स्टोर (गोदाम)', head: 'विकास यादव', role: 'कच्चे माल व तैयार फर्नीचर की सुरक्षा' },
    { id: 5, name: 'पैकिंग व डिस्पैच', head: 'संदीप वर्मा', role: 'बबल रैपिंग, कार्टन पैकिंग और ट्रांसपोर्ट बुकिंग' },
    { id: 6, name: 'सेल्स व CRM विभाग', head: 'अमित सिंह', role: 'लीड मैनेजमेंट, फोन कॉल व कस्टमर डीलिंग' },
    { id: 7, name: 'अकाउंट्स व बिलिंग', head: 'महेश गुप्ता', role: 'एडवांस पेमेंट, जीएसटी इनवॉइस और लेजर' },
    { id: 8, name: 'आफ्टर-सेल्स सर्विस', head: 'विजय सैनी', role: 'स्पेयर पार्ट्स डिलीवरी, वारंटी व शिकायत निवारण' },
    { id: 9, name: 'मार्केटिंग विभाग', head: 'पूजा मेहरा', role: 'इंडियामार्ट, सोशल मीडिया व प्रचार' }
  ]
};

// Storage helper
const USERS_KEY = 'rbc_sales_users';
const CURRENT_USER_KEY = 'rbc_sales_current_user';
const CONFIG_KEY = 'rbc_sales_company_config';

const readJson = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

export const getStoredUsers = () => {
  return readJson(USERS_KEY, INITIAL_USERS);
};

export const saveStoredUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getCurrentUser = () => {
  return readJson(CURRENT_USER_KEY, null);
};

export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const getCompanyConfig = () => {
  return readJson(CONFIG_KEY, INITIAL_COMPANY_CONFIG);
};

export const saveCompanyConfig = (config) => {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
};
