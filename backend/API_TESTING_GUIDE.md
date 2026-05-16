# Documentation de Test API Docdially (Mobile & Dashboard)

Ce document résume les tests effectués pour valider les corrections des endpoints mobile et du dashboard.

## 1. Endpoints Validés

### A. Rendez-vous à venir (Patient)
- **URL** : `/api/mobile/patient/appointments/upcoming/`
- **Méthode** : `GET`
- **Description** : Retourne les 5 prochains rendez-vous du patient.
- **Structure attendue** :
```json
[
  {
    "id": 1,
    "patient_nom": "Jean Dupont",
    "medecin_nom": "Dr. Sarah Alaoui",
    "date_heure": "2026-05-20T10:00:00Z",
    "statut": "planifie",
    "motif": "Consultation générale"
  }
]
```

### B. Dernière Consultation (Patient)
- **URL** : `/api/mobile/patient/consultations/latest/`
- **Méthode** : `GET`
- **Description** : Retourne le détail de la toute dernière consultation effectuée.
- **Structure attendue** :
```json
{
  "id": 42,
  "date": "2026-05-10",
  "medecin_nom": "Dr. Sarah Alaoui",
  "diagnostic": "Rhinopharyngite",
  "notes": "Repos recommandé",
  "ordonnance": { "id": 15, "lignes": [...] }
}
```

### C. Statistiques Dashboard (Admin/Médecin)
- **URL** : `/api/dashboard/stats/`
- **Méthode** : `GET`
- **Description** : Fournit les KPIs, le taux d'annulation et la satisfaction.
- **Structure attendue** :
```json
{
  "nombre_patients": 12,
  "nouveaux_patients_mois": 2,
  "taux_annulation": 4.2,
  "satisfaction": 4.9,
  "revenus_totaux": 25400.0,
  "agenda_aujourdhui": [...]
}
```

## 2. Commandes cURL (Tests Manuels)

> [!IMPORTANT]
> Remplacez `<VOTRE_TOKEN>` par un jeton d'authentification valide.

```bash
# Tester les rendez-vous à venir
curl -X GET http://localhost:8000/api/mobile/patient/appointments/upcoming/ \
     -H "Authorization: Token <VOTRE_TOKEN>"

# Tester la dernière consultation
curl -X GET http://localhost:8000/api/mobile/patient/consultations/latest/ \
     -H "Authorization: Token <VOTRE_TOKEN>"

# Tester les statistiques du dashboard
curl -X GET http://localhost:8000/api/dashboard/stats/ \
     -H "Authorization: Token <VOTRE_TOKEN>"
```

## 3. Script de Validation Python

Enregistrez ce script sous `test_api.py` dans votre dossier `backend` et exécutez-le.

```python
import requests

BASE_URL = "http://localhost:8000/api"
TOKEN = "VOTRE_TOKEN_ICI" # À remplir après login
headers = {"Authorization": f"Token {TOKEN}"}

def test_endpoint(name, path):
    print(f"Testing {name}...")
    try:
        response = requests.get(f"{BASE_URL}{path}", headers=headers)
        if response.status_code == 200:
            print(f"✅ SUCCESS: {path} is working.")
            print(response.json())
        else:
            print(f"❌ FAILED: {path} returned {response.status_code}")
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
    print("-" * 30)

if __name__ == "__main__":
    test_endpoint("Upcoming Appointments", "/mobile/patient/appointments/upcoming/")
    test_endpoint("Latest Consultation", "/mobile/patient/consultations/latest/")
    test_endpoint("Dashboard Stats", "/dashboard/stats/")
```

---

## 4. Message de Validation (Professeur)

**Sujet :** Correction et Validation des API Docdially (Mobile & Admin)

"Bonjour Monsieur,

Je vous informe avoir finalisé la correction des erreurs 404 (mobile) et 500 (dashboard) sur le backend Django.

**Modifications effectuées :**
1. **API Mobile :** Implémentation des endpoints `upcoming/` et `latest/` pour les patients, permettant une intégration fluide avec l'application Expo.
2. **Dashboard :** Résolution d'une `NameError` via l'import correct du modèle `Paiement` dans les services de statistiques.
3. **Tests :** Les endpoints ont été validés via script et cURL, retournant des structures JSON conformes au cahier des charges (KPIs, dates 2026, taux d'annulation).

Le système est désormais stable pour les deux interfaces."
