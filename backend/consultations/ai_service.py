import re


class MedicalChatbotService:
    """Rule-based medical assistant for prescription guidance and simple triage."""

    MEDICAMENT_KNOWLEDGE = {
        'paracetamol': {
            'aliases': ['paracétamol', 'doliprane', 'efferalgan', 'باراسيتامول'],
            'conseils': [
                'Respectez 4 à 6 heures entre deux prises.',
                'Ne dépassez pas la dose prescrite ni 4 grammes par jour chez l’adulte.',
                'Évitez les associations avec un autre médicament contenant du paracétamol.',
            ],
            'effets_secondaires': ['Nausées rares', 'Risque hépatique en cas de surdosage'],
            'contre_indications': ['Maladie grave du foie', 'Allergie au paracétamol'],
        },
        'ibuprofene': {
            'aliases': ['ibuprofène', 'brufen', 'nurofen', 'إيبوبروفين'],
            'conseils': [
                'Prenez-le pendant un repas avec un grand verre d’eau.',
                'Évitez l’alcool et ne prolongez pas le traitement sans avis médical.',
            ],
            'effets_secondaires': ['Brûlures d’estomac', 'Nausées', 'Risque rénal chez les patients fragiles'],
            'contre_indications': ['Ulcère gastrique', 'Insuffisance rénale', 'Grossesse à partir du 6e mois'],
        },
        'amoxicilline': {
            'aliases': ['augmentin', 'amoxil', 'أموكسيسيلين'],
            'conseils': [
                'Terminez toujours l’antibiotique, même si vous vous sentez mieux.',
                'Prenez les doses à heures régulières.',
                'Signalez rapidement toute éruption cutanée ou gêne respiratoire.',
            ],
            'effets_secondaires': ['Diarrhée', 'Nausées', 'Éruption cutanée'],
            'contre_indications': ['Allergie aux pénicillines', 'Mononucléose infectieuse'],
        },
        'metformine': {
            'aliases': ['glucophage', 'ميتفورمين'],
            'conseils': ['Prenez-la au cours du repas.', 'Surveillez les troubles digestifs au début du traitement.'],
            'effets_secondaires': ['Diarrhée', 'Nausées', 'Goût métallique'],
            'contre_indications': ['Insuffisance rénale sévère', 'Déshydratation importante'],
        },
        'omeprazole': {
            'aliases': ['oméprazole', 'mopral', 'أوميبرازول'],
            'conseils': ['Prenez-le le matin avant le repas.', 'Respectez la durée prescrite.'],
            'effets_secondaires': ['Maux de tête', 'Troubles digestifs légers'],
            'contre_indications': ['Allergie connue au médicament'],
        },
    }

    GENERAL_ADVICE = {
        'fr': [
            'Prenez vos médicaments exactement comme indiqué sur l’ordonnance.',
            'Hydratez-vous correctement et reposez-vous.',
            'Consultez rapidement en cas de douleur thoracique, essoufflement, malaise, fièvre persistante ou allergie.',
        ],
        'ar': [
            'خذ الأدوية كما وصفها الطبيب بالضبط.',
            'اشرب الماء وخذ قسطا كافيا من الراحة.',
            'استشر الطبيب بسرعة إذا كان هناك ألم في الصدر أو ضيق في التنفس أو حساسية.',
        ],
        'darija': [
            'خد الدوا كيف وصفو الطبيب وما تبدلش الجرعة بوحدك.',
            'شرب الما وارتاح مزيان.',
            'إلى كان ألم فالصدر، ضيق النفس، حساسية ولا سخانة طويلة، خاصك تشوف الطبيب بسرعة.',
        ],
    }

    SYMPTOM_RULES = {
        'urgent': ['douleur thoracique', 'chest pain', 'ضيق التنفس', 'ألم في الصدر', 'khnqa', 'نقص النفس', 'malaise'],
        'fever': ['fièvre', 'fievre', 'سخانة', 'skhana', 'حمى'],
        'pain': ['douleur', 'وجع', 'wja3', 'صداع', 'mal'],
        'digestive': ['diarrhée', 'diarrhee', 'قيء', 't9ya', 'vomissement', 'معدة'],
    }

    @classmethod
    def detect_language(cls, text):
        lowered = text.lower()
        if any(word in lowered for word in ['wach', 'bghit', 'kifach', 'skhana', 'wja3', 'daba']):
            return 'darija'
        if re.search(r'[\u0600-\u06FF]', text):
            return 'ar'
        return 'fr'

    @classmethod
    def get_medicament_info(cls, nom_medicament):
        normalized = nom_medicament.lower()
        for key, info in cls.MEDICAMENT_KNOWLEDGE.items():
            aliases = [key, *info.get('aliases', [])]
            if any(alias.lower() in normalized for alias in aliases):
                return info
        return None

    @classmethod
    def get_prescription_advice(cls, ordonnance):
        lignes = ordonnance.lignes.select_related('medicament')
        conseils = {
            'medicaments': [],
            'conseils_generaux': cls.GENERAL_ADVICE['fr'],
            'effets_secondaires': [],
            'contre_indications': [],
        }

        for ligne in lignes:
            info = cls.get_medicament_info(ligne.medicament.nom)
            conseils['medicaments'].append({
                'nom': ligne.medicament.nom,
                'posologie': ligne.posologie,
                'duree': ligne.duree,
                'conseils': info.get('conseils', ['Suivez les indications de votre médecin.']) if info else ['Suivez les indications de votre médecin.'],
            })
            if info:
                conseils['effets_secondaires'].extend(item for item in info.get('effets_secondaires', []) if item not in conseils['effets_secondaires'])
                conseils['contre_indications'].extend(item for item in info.get('contre_indications', []) if item not in conseils['contre_indications'])

        if ordonnance.duree_traitement:
            conseils['conseils_generaux'].append(f'Durée du traitement: {ordonnance.duree_traitement}')
        return conseils

    @classmethod
    def ask_question(cls, question, ordonnance=None):
        lang = cls.detect_language(question)
        lowered = question.lower()

        if any(term in lowered for term in cls.SYMPTOM_RULES['urgent']):
            return cls._translate(lang, 'Ces symptômes peuvent être urgents. Contactez immédiatement un médecin ou les urgences.')
        if any(term in lowered for term in cls.SYMPTOM_RULES['fever']):
            return cls._translate(lang, 'Surveillez la température, hydratez-vous et consultez si la fièvre persiste plus de 48h ou dépasse 39°C.')
        if any(term in lowered for term in cls.SYMPTOM_RULES['digestive']):
            return cls._translate(lang, 'Hydratez-vous par petites quantités. Consultez en cas de sang, déshydratation, douleur forte ou symptômes persistants.')
        if any(term in lowered for term in ['oubli', 'نسيت', 'nssit', 'raté', 'rate']):
            return cls._translate(lang, 'Si vous oubliez une dose, prenez-la dès que possible sauf si la prochaine dose est proche. Ne doublez pas la dose.')

        if ordonnance:
            if any(term in lowered for term in ['quand', 'heure', 'moment', 'كيفاش', 'وقت', 'kifach']):
                return cls._answer_schedule(ordonnance, lang)
            if any(term in lowered for term in ['effet', 'danger', 'أعراض', 'khatar']):
                return cls._answer_side_effects(ordonnance, lang)
            if any(term in lowered for term in ['contre', 'interdit', 'ممنوع']):
                return cls._answer_contraindications(ordonnance, lang)
            return cls._answer_general(ordonnance, lang)

        return cls._translate(lang, 'Je peux donner une orientation simple, mais seul un médecin peut poser un diagnostic. Décrivez vos symptômes ou sélectionnez une ordonnance.')

    @classmethod
    def _answer_schedule(cls, ordonnance, lang):
        lignes = ordonnance.lignes.select_related('medicament')
        if not lignes:
            return cls._translate(lang, 'Aucun médicament trouvé dans cette ordonnance.')
        details = '\n'.join([f"- {ligne.medicament.nom}: {ligne.posologie}" for ligne in lignes])
        return cls._translate(lang, f'Plan de prise:\n{details}\nRespectez les horaires prescrits.')

    @classmethod
    def _answer_side_effects(cls, ordonnance, lang):
        effets = []
        for ligne in ordonnance.lignes.select_related('medicament'):
            info = cls.get_medicament_info(ligne.medicament.nom)
            if info:
                effets.extend(info.get('effets_secondaires', []))
        if not effets:
            return cls._translate(lang, 'Aucun effet secondaire fréquent identifié dans ma base. Consultez en cas de symptôme inhabituel.')
        return cls._translate(lang, 'Effets secondaires possibles:\n' + '\n'.join(f'- {item}' for item in sorted(set(effets))))

    @classmethod
    def _answer_contraindications(cls, ordonnance, lang):
        items = []
        for ligne in ordonnance.lignes.select_related('medicament'):
            info = cls.get_medicament_info(ligne.medicament.nom)
            if info:
                items.extend(info.get('contre_indications', []))
        if not items:
            return cls._translate(lang, 'Aucune contre-indication majeure identifiée dans ma base. En cas de doute, contactez votre médecin.')
        return cls._translate(lang, 'Contre-indications à vérifier:\n' + '\n'.join(f'- {item}' for item in sorted(set(items))))

    @classmethod
    def _answer_general(cls, ordonnance, lang):
        advice = cls.get_prescription_advice(ordonnance)
        meds = ', '.join(item['nom'] for item in advice['medicaments']) or 'votre traitement'
        return cls._translate(lang, f'Pour {meds}, suivez l’ordonnance et contactez votre médecin si les symptômes s’aggravent.')

    @classmethod
    def _translate(cls, lang, message):
        if lang == 'ar':
            return f"{message}\n\nتنبيه: هذه معلومات إرشادية ولا تعوض استشارة الطبيب."
        if lang == 'darija':
            return f"{message}\n\nتنبيه: هاد الجواب غير للإرشاد وما كيعوضش الطبيب."
        return f"{message}\n\nInformation indicative, ne remplace pas une consultation médicale."
