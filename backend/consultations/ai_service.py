"""
Service IA pour le chatbot médical - Base de connaissances intégrée
"""

class MedicalChatbotService:
    """Service de conseils médicaux basé sur l'ordonnance"""
    
    # Base de connaissances des médicaments
    MEDICAMENT_KNOWLEDGE = {
        "paracétamol": {
            "conseils": [
                "Respectez un intervalle de 4 à 6 heures entre chaque prise",
                "Ne dépassez pas 4 grammes par jour",
                "À prendre de préférence pendant les repas",
                "Ne pas associer avec d'autres médicaments contenant du paracétamol"
            ],
            "effets_secondaires": [
                "Rares aux doses normales",
                "Possibles nausées",
                "Risque hépatique en cas de surdosage"
            ],
            "contre_indications": [
                "Maladie grave du foie",
                "Allergie au paracétamol",
                "Alcoolisme chronique"
            ]
        },
        "ibuprofène": {
            "conseils": [
                "À prendre PENDANT les repas pour protéger l'estomac",
                "Buvez beaucoup d'eau",
                "Évitez l'alcool",
                "Durée maximale: 3 à 5 jours"
            ],
            "effets_secondaires": [
                "Brûlures d'estomac",
                "Nausées",
                "Maux de tête"
            ],
            "contre_indications": [
                "Ulcère gastrique",
                "Insuffisance rénale",
                "Grossesse (à partir du 6ème mois)"
            ]
        },
        "amoxicilline": {
            "conseils": [
                "Terminez TOUJOURS le traitement complet",
                "Prenez à heures régulières (toutes les 8h)",
                "Signalez toute éruption cutanée"
            ],
            "effets_secondaires": [
                "Diarrhée",
                "Nausées",
                "Éruptions cutanées"
            ],
            "contre_indications": [
                "Allergie aux pénicillines",
                "Mononucléose infectieuse"
            ]
        },
        "spasfon": {
            "conseils": [
                "À prendre dès l'apparition des douleurs",
                "Espacez les prises de 4h minimum"
            ],
            "effets_secondaires": [
                "Rares aux doses normales"
            ],
            "contre_indications": [
                "Allergie à un composant"
            ]
        }
    }
    
    CONSEILS_GENERAUX = {
        "medicaments": "Prenez vos médicaments aux heures prescrites. N'arrêtez pas le traitement sans avis médical.",
        "alimentation": "Adoptez une alimentation équilibrée. Évitez les aliments trop gras si vous avez des troubles digestifs.",
        "hydratation": "Buvez au moins 1,5 litre d'eau par jour.",
        "repos": "Le sommeil est essentiel pour la guérison. Dormez 7 à 8h par nuit.",
        "alcool": "L'alcool est FORTEMENT déconseillé pendant tout traitement médicamenteux."
    }
    
    @classmethod
    def get_medicament_info(cls, nom_medicament):
        """Trouve les informations d'un médicament"""
        for key, info in cls.MEDICAMENT_KNOWLEDGE.items():
            if key.lower() in nom_medicament.lower():
                return info
        return None
    
    @classmethod
    def get_prescription_advice(cls, ordonnance):
        """Génère des conseils complets pour l'ordonnance"""
        lignes = ordonnance.lignes.select_related('medicament')
        conseils = {
            "medicaments": [],
            "conseils_generaux": [],
            "effets_secondaires": [],
            "contre_indications": []
        }
        
        for ligne in lignes:
            nom = ligne.medicament.nom
            info = cls.get_medicament_info(nom)
            
            med_data = {
                "nom": nom,
                "posologie": ligne.posologie,
                "duree": ligne.duree,
                "conseils": info.get("conseils", ["Suivez les indications de votre médecin."]) if info else ["Suivez les indications de votre médecin."]
            }
            conseils["medicaments"].append(med_data)
            
            if info:
                for effet in info.get("effets_secondaires", []):
                    if effet not in conseils["effets_secondaires"]:
                        conseils["effets_secondaires"].append(effet)
                for ci in info.get("contre_indications", []):
                    if ci not in conseils["contre_indications"]:
                        conseils["contre_indications"].append(ci)
        
        # Ajouter conseils généraux
        for key, value in cls.CONSEILS_GENERAUX.items():
            conseils["conseils_generaux"].append(value)
        
        if ordonnance.duree_traitement:
            conseils["conseils_generaux"].append(f"📅 Durée du traitement: {ordonnance.duree_traitement}")
        
        return conseils
    
    @classmethod
    def ask_question(cls, question, ordonnance):
        """Répond à une question spécifique"""
        question_lower = question.lower()
        
        # Détection des catégories de questions
        if any(word in question_lower for word in ["quand prendre", "heure", "moment", "fréquence", "comment prendre"]):
            return cls._answer_schedule(ordonnance)
        
        elif any(word in question_lower for word in ["effet secondaire", "effets secondaires", "effet indésirable", "danger"]):
            return cls._answer_side_effects(ordonnance)
        
        elif any(word in question_lower for word in ["contre indication", "contre-indication", "interdit", "déconseillé", "quand éviter"]):
            return cls._answer_contraindications(ordonnance)
        
        elif any(word in question_lower for word in ["manger", "alimentation", "repas", "nourriture", "quoi manger"]):
            return cls.CONSEILS_GENERAUX["alimentation"]
        
        elif any(word in question_lower for word in ["alcool", "boire", "vin", "bière"]):
            return cls.CONSEILS_GENERAUX["alcool"]
        
        elif any(word in question_lower for word in ["durer", "durée", "longtemps", "traitement", "combien de temps"]):
            return cls._answer_duration(ordonnance)
        
        elif any(word in question_lower for word in ["oubli", "oublier", "raté"]):
            return cls._answer_missed_dose()
        
        else:
            return cls._answer_general(ordonnance)
    
    @classmethod
    def _answer_schedule(cls, ordonnance):
        """Réponse sur les horaires de prise"""
        lignes = ordonnance.lignes.select_related('medicament')
        if not lignes:
            return "Aucun médicament trouvé dans cette ordonnance."
        
        reponse = "⏰ **Plan de prise des médicaments :**\n\n"
        for ligne in lignes:
            reponse += f"💊 **{ligne.medicament.nom}** : {ligne.posologie}\n"
        reponse += "\n💡 **Conseil :** Notez vos heures de prise. Utilisez un pilulier si vous prenez plusieurs médicaments."
        return reponse
    
    @classmethod
    def _answer_side_effects(cls, ordonnance):
        """Réponse sur les effets secondaires"""
        lignes = ordonnance.lignes.select_related('medicament')
        effets = []
        
        for ligne in lignes:
            info = cls.get_medicament_info(ligne.medicament.nom)
            if info and info.get("effets_secondaires"):
                effets.extend(info["effets_secondaires"])
        
        if effets:
            effets_uniques = list(set(effets))
            reponse = "⚠️ **Effets secondaires possibles :**\n\n"
            for effet in effets_uniques:
                reponse += f"• {effet}\n"
            reponse += "\n💡 Si un effet vous gêne, consultez votre médecin."
            return reponse
        return "✅ La plupart des patients ne ressentent pas d'effets secondaires significatifs."
    
    @classmethod
    def _answer_contraindications(cls, ordonnance):
        """Réponse sur les contre-indications"""
        lignes = ordonnance.lignes.select_related('medicament')
        contre_indics = []
        
        for ligne in lignes:
            info = cls.get_medicament_info(ligne.medicament.nom)
            if info and info.get("contre_indications"):
                contre_indics.extend(info["contre_indications"])
        
        if contre_indics:
            ci_uniques = list(set(contre_indics))
            reponse = "🚫 **Contre-indications :**\n\n"
            for ci in ci_uniques:
                reponse += f"• {ci}\n"
            reponse += "\n💡 En cas de doute, consultez votre médecin."
            return reponse
        return "✅ Aucune contre-indication majeure identifiée."
    
    @classmethod
    def _answer_duration(cls, ordonnance):
        """Réponse sur la durée"""
        if ordonnance.duree_traitement:
            return f"📅 **Durée du traitement :** {ordonnance.duree_traitement}\n\n⚠️ **Important :** Terminez toujours votre traitement même si vous vous sentez mieux."
        return "📅 La durée du traitement est indiquée sur votre ordonnance. Respectez-la scrupuleusement."
    
    @classmethod
    def _answer_missed_dose(cls):
        """Réponse en cas d'oubli de dose"""
        return "⏰ **Si vous oubliez une dose :**\n\n• Prenez-la dès que possible\n• Si l'heure de la dose suivante est proche, sautez la dose oubliée\n• Ne doublez pas la dose suivante\n• Notez vos prises pour ne pas oublier"
    
    @classmethod
    def _answer_general(cls, ordonnance):
        """Réponse générale"""
        conseils = cls.get_prescription_advice(ordonnance)
        reponse = "💙 **Conseils santé généraux :**\n\n"
        for conseil in conseils["conseils_generaux"][:4]:
            reponse += f"• {conseil}\n"
        reponse += "\n💡 Pour toute question spécifique, consultez votre médecin."
        return reponse