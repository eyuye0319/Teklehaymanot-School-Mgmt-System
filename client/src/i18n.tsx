// client/src/i18n.tsx
// English / Amharic text. Pick a language with useLang().setLang; it is kept in localStorage.
import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'am';

const en = {
  'lang.en': 'English',
  'lang.am': 'አማርኛ',

  'brand.name': 'Teklehaymanot',
  'brand.system': 'Secondary School Management System',

  'login.heroPre': 'Empowering the future of ',
  'login.heroHighlight': 'academic',
  'login.heroPost': ' excellence.',
  'login.heroText': 'Unlock daily attendance logs, grading transcripts, financial ledgers, and interactive homework modules through TSSMS role-based security.',
  'login.featureAttendance': 'Attendance Tracking',
  'login.featureReports': 'Academic Reports',
  'login.featureSecure': 'Secure & Reliable',
  'login.motto': 'Together for a brighter future',
  'login.titleA': 'Account ',
  'login.titleB': 'Sign In',
  'login.subtitle': 'Enter your credentials below to access your custom student, teacher, or administrative dashboard.',
  'login.email': 'School Email',
  'login.password': 'School Password',
  'login.forgot': 'Forgot password?',
  'login.forgotHelp': 'Please contact the school office. An administrator can reset your password and give you a new temporary one.',
  'login.submit': 'Enter TSSMS Terminal',
  'login.or': 'OR',
  'login.createAccount': 'Create Account',
  'login.newMember': 'New member of Teklehaymanot faculty or student body?',
  'login.missing': 'Please provide both your school email and password.',
  'login.failed': 'Authentication failed. Please check your credentials.',
  'login.network': 'Connecting to server failed. Please try again.',
  'login.alert': 'Authentication Alert',
  'login.granted': 'Access Granted',
  'login.welcome': 'Welcome back! Opening your dashboard...',
  'login.demo': 'Demo accounts (quick fill)',
  'login.showPassword': 'Show password',
  'login.hidePassword': 'Hide password',
  'login.portal': 'Authorized portal access',
  'login.footer': 'Secure access · Teklehaymanot Secondary School',
  'login.signingIn': 'Signing in...',
  'login.emailPlaceholder': 'Enter your school email',
  'login.passwordPlaceholder': 'Enter your password',
  'login.tssmsPortal': 'TSSMS portal',

  'nav.heading': 'Academic Modules',
  'nav.dashboard': 'Overview Dashboard',
  'nav.students': 'Scholars Registry',
  'nav.teachers': 'Faculty Staff',
  'nav.classes_subjects': 'Academic Streams',
  'nav.attendance': 'Daily Attendance',
  'nav.exams_grades': 'Exams & Transcripts',
  'nav.assignments': 'Homework Assignments',
  'nav.library': 'Library Catalog',
  'nav.finance': 'Financial Ledger',
  'nav.announcements': 'Bulletin Board',
  'nav.timetable': 'Lecture Timetables',

  'app.logout': 'Sign out',
  'app.changePassword': 'Change password',
  'app.backup': 'Download backup',
  'app.language': 'Language',
};

export type TKey = keyof typeof en;

const am: Partial<Record<TKey, string>> = {
  'brand.name': 'ተክለሃይማኖት',
  'brand.system': 'የሁለተኛ ደረጃ ትምህርት ቤት አስተዳደር ሥርዓት',

  'login.heroPre': 'የ',
  'login.heroHighlight': 'ትምህርት',
  'login.heroPost': ' ልቀትን ወደፊት እናጎለብታለን።',
  'login.heroText': 'የዕለት መገኘት መዝገብ፣ የውጤት ማስረጃ፣ የክፍያ መዝገብ እና የቤት ሥራዎች፣ በTSSMS ሚና-ተኮር ደህንነት።',
  'login.featureAttendance': 'የመገኘት ክትትል',
  'login.featureReports': 'የትምህርት ሪፖርቶች',
  'login.featureSecure': 'ደህንነቱ የተጠበቀ',
  'login.motto': 'በጋራ ለብሩህ ነገ',
  'login.titleA': 'ወደ መለያዎ ',
  'login.titleB': 'ይግቡ',
  'login.subtitle': 'የተማሪ፣ የመምህር ወይም የአስተዳደር ገጽዎን ለመክፈት መረጃዎን ከታች ያስገቡ።',
  'login.email': 'የትምህርት ቤት ኢሜይል',
  'login.password': 'የይለፍ ቃል',
  'login.forgot': 'የይለፍ ቃል ረሱ?',
  'login.forgotHelp': 'እባክዎ የትምህርት ቤቱን ቢሮ ያነጋግሩ። አስተዳዳሪው የይለፍ ቃልዎን ዳግም አስጀምሮ ጊዜያዊ የይለፍ ቃል ይሰጥዎታል።',
  'login.submit': 'ወደ TSSMS ይግቡ',
  'login.or': 'ወይም',
  'login.createAccount': 'መለያ ይፍጠሩ',
  'login.newMember': 'የተክለሃይማኖት አዲስ መምህር ወይም ተማሪ ነዎት?',
  'login.missing': 'እባክዎ ኢሜይልዎን እና የይለፍ ቃልዎን ያስገቡ።',
  'login.failed': 'መግባት አልተቻለም። ኢሜይልዎን እና የይለፍ ቃልዎን ያረጋግጡ።',
  'login.network': 'ከአገልጋዩ ጋር መገናኘት አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
  'login.alert': 'የመግቢያ ማስጠንቀቂያ',
  'login.granted': 'ገብተዋል',
  'login.welcome': 'እንኳን ደህና መጡ! ገጽዎ እየተከፈተ ነው...',
  'login.demo': 'የሙከራ መለያዎች',
  'login.showPassword': 'የይለፍ ቃል አሳይ',
  'login.hidePassword': 'የይለፍ ቃል ደብቅ',
  'login.portal': 'የተፈቀደ መግቢያ',
  'login.footer': 'ደህንነቱ የተጠበቀ መግቢያ · ተክለሃይማኖት ሁለተኛ ደረጃ ትምህርት ቤት',
  'login.signingIn': 'በመግባት ላይ...',
  'login.emailPlaceholder': 'የትምህርት ቤት ኢሜይልዎን ያስገቡ',
  'login.passwordPlaceholder': 'የይለፍ ቃልዎን ያስገቡ',
  'login.tssmsPortal': 'TSSMS መግቢያ',

  'nav.heading': 'የትምህርት ክፍሎች',
  'nav.dashboard': 'ዋና ገጽ',
  'nav.students': 'ተማሪዎች',
  'nav.teachers': 'መምህራን',
  'nav.classes_subjects': 'ክፍሎች እና ትምህርቶች',
  'nav.attendance': 'የዕለት መገኘት',
  'nav.exams_grades': 'ፈተናዎች እና ውጤቶች',
  'nav.assignments': 'የቤት ሥራዎች',
  'nav.library': 'ቤተ-መጻሕፍት',
  'nav.finance': 'ክፍያዎች',
  'nav.announcements': 'ማስታወቂያዎች',
  'nav.timetable': 'የክፍለ ጊዜ ሰሌዳ',

  'app.logout': 'ውጣ',
  'app.changePassword': 'የይለፍ ቃል ቀይር',
  'app.backup': 'መጠባበቂያ አውርድ',
  'app.language': 'ቋንቋ',
};

const dictionaries: Record<Lang, Partial<Record<TKey, string>>> = { en, am };
const STORAGE_KEY = 'tssms_lang';

function initialLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'am' ? 'am' : 'en';
  } catch {
    return 'en';
  }
}

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TKey) => string;
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: key => en[key],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode */ }
  };

  const t = (key: TKey) => dictionaries[lang][key] ?? en[key];

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
