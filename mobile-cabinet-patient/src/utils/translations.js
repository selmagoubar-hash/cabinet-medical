export const translations = {
  fr: {
    hello: 'Bonjour',
    appointments: 'Rendez-vous',
    consultations: 'Consultations',
    prescriptions: 'Ordonnances',
    profile: 'Profil',
    chatbotPlaceholder: 'Posez une question sur votre traitement...',
  },
  en: {
    hello: 'Hello',
    appointments: 'Appointments',
    consultations: 'Consultations',
    prescriptions: 'Prescriptions',
    profile: 'Profile',
    chatbotPlaceholder: 'Ask a question about your treatment...',
  },
  ar: {
    hello: 'مرحبا',
    appointments: 'المواعيد',
    consultations: 'الفحوصات',
    prescriptions: 'الوصفات',
    profile: 'الملف الشخصي',
    chatbotPlaceholder: 'اسأل عن علاجك...',
  },
  darija: {
    hello: 'سلام',
    appointments: 'المواعيد',
    consultations: 'الكشوفات',
    prescriptions: 'الوردونات',
    profile: 'البروفيل',
    chatbotPlaceholder: 'سولني على الدوا ديالك...',
  },
};

export const t = (language, key) => translations[language]?.[key] || translations.fr[key] || key;
