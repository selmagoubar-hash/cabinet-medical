export const MEDICAMENT_KNOWLEDGE = {
  fr: {
    paracetamol: {
      conseils: ['Prenez la dose prescrite toutes les 4 à 6 heures.', 'Ne dépassez pas 4 g par jour.', 'Évitez de le combiner avec d’autres produits contenant du paracétamol.'],
      effets_secondaires: ['Nausées rares', 'Réaction allergique rare', 'Risque hépatique en surdosage'],
      contre_indications: ['Maladie du foie', 'Allergie au paracétamol'],
    },
    amoxicilline: {
      conseils: ['Respectez la durée complète du traitement.', 'Prenez les prises à heures régulières.', 'Consultez en cas d’éruption ou gêne respiratoire.'],
      effets_secondaires: ['Diarrhée', 'Nausées', 'Éruption cutanée'],
      contre_indications: ['Allergie aux pénicillines'],
    },
  },
  en: {
    paracetamol: {
      conseils: ['Take the prescribed dose every 4 to 6 hours.', 'Do not exceed 4 g per day.', 'Avoid combining with other acetaminophen products.'],
      effets_secondaires: ['Rare nausea', 'Rare allergic reaction', 'Liver risk with overdose'],
      contre_indications: ['Liver disease', 'Paracetamol allergy'],
    },
  },
  ar: {
    paracetamol: {
      conseils: ['خذ الجرعة الموصوفة كل 4 إلى 6 ساعات.', 'لا تتجاوز 4 غرامات في اليوم.', 'لا تخلطه مع أدوية أخرى تحتوي على باراسيتامول.'],
      effets_secondaires: ['غثيان نادر', 'حساسية نادرة', 'خطر على الكبد عند الجرعة الزائدة'],
      contre_indications: ['مرض الكبد', 'حساسية من الباراسيتامول'],
    },
  },
  darija: {
    paracetamol: {
      conseils: ['كل 4 ولا 6 ساعات خو حبة حسب الوصفة.', 'ما تفوتش 4 غرامات فالنهار.', 'خودها مع الماكلة إلا كان كيوجعك الكرش.', 'ما تخلطوش مع دوا آخر فيه paracetamol.'],
      effets_secondaires: ['نادرين', 'ممكن الغثيان', 'خطر على الكبد إلا تزربتي فالجرعة'],
      contre_indications: ['مرض الكبد', 'الحساسية من paracetamol'],
    },
  },
};

const arabicRegex = /[\u0600-\u06FF]/;
const darijaWords = ['شنو', 'واش', 'بغيت', 'دابا', 'عفاك', 'فاش', 'كيفاش', 'ديالي'];

export const detectLanguage = (text = '') => {
  const lower = text.toLowerCase();
  if (darijaWords.some((word) => lower.includes(word))) return 'darija';
  if (arabicRegex.test(text)) return 'ar';
  if (/\b(what|how|when|dose|pain|medicine|appointment)\b/.test(lower)) return 'en';
  return 'fr';
};

const getIntent = (text = '') => {
  const lower = text.toLowerCase();
  if (/(effet|side|أعراض|اعراض|تأثير|اثار|تقي|كيضر)/.test(lower)) return 'effets_secondaires';
  if (/(contre|allerg|حساسية|ممنوع|interdit|مانع)/.test(lower)) return 'contre_indications';
  return 'conseils';
};

const findMedication = (text, prescription) => {
  const lower = text.toLowerCase();
  const fromPrescription = prescription?.lignes?.map((line) => line.medicament_nom || '').filter(Boolean) || [];
  const candidates = [...fromPrescription, 'paracetamol', 'paracétamol', 'amoxicilline'];
  return candidates.find((name) => lower.includes(name.toLowerCase())) || candidates[0] || 'paracetamol';
};

export const chatbotService = {
  answer(question, { language, prescription, history = [] } = {}) {
    const lang = language || detectLanguage(question);
    const med = findMedication(question, prescription).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const intent = getIntent(question);
    const entry = MEDICAMENT_KNOWLEDGE[lang]?.[med] || MEDICAMENT_KNOWLEDGE.fr[med] || MEDICAMENT_KNOWLEDGE.fr.paracetamol;
    const lines = entry?.[intent] || entry?.conseils || [];
    const prefix = {
      fr: 'Voici les conseils utiles :',
      en: 'Here is what you should know:',
      ar: 'هذه نصائح مهمة:',
      darija: 'ها شنو خاصك تعرف:',
    }[lang];
    const safety = {
      fr: 'En cas de réaction forte ou de doute, contactez votre médecin.',
      en: 'If symptoms worsen or you are unsure, contact your doctor.',
      ar: 'إذا زادت الأعراض أو كان عندك شك، تواصل مع الطبيب.',
      darija: 'إلا تزادت الأعراض ولا بقى عندك شك، عيط للطبيب.',
    }[lang];
    return {
      language: lang,
      text: `${prefix}\n${lines.map((line) => `- ${line}`).join('\n')}\n\n${safety}`,
      history: [...history, { role: 'user', content: question }, { role: 'assistant', content: lines.join(' ') }],
    };
  },
};
