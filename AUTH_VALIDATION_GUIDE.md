# Validation de l'Authentification Docdially (Mobile)

Ce guide permet de confirmer que la gestion automatisée des tokens `Authorization: Token` fonctionne correctement entre l'application mobile et le backend Django.

## 1. Script de Test de Validation (Python)

Utilisez ce script pour simuler le comportement de l'application mobile avec un jeton d'accès.

```python
import requests

# Remplacez par votre IP locale et votre token
BASE_URL = "http://192.168.1.100:8000/api" 
TOKEN = "VOTRE_TOKEN_ICI"

headers = {
    "Authorization": f"Token {TOKEN}",
    "Content-Type": "application/json"
}

def check_endpoint(name, path):
    url = f"{BASE_URL}{path}"
    print(f"🔍 Test de {name}...")
    try:
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            print(f"✅ SUCCESS: {path} (200 OK)")
            print(f"   Données: {response.json()[:1] if isinstance(response.json(), list) else 'Objet reçu'}")
        elif response.status_code == 403:
            print(f"❌ AUTH ERROR: Jeton invalide ou permissions insuffisantes (403)")
        else:
            print(f"❌ ERROR: {response.status_code}")
    except Exception as e:
        print(f"❌ CONNECTION ERROR: {str(e)}")

if __name__ == "__main__":
    check_endpoint("Rendez-vous à venir", "/mobile/patient/appointments/upcoming/")
    check_endpoint("Dernière Consultation", "/mobile/patient/consultations/latest/")
```

## 2. Commandes cURL (Validation Manuelle)

Exécutez ces commandes dans votre terminal pour une vérification rapide :

```bash
# Test Endpoint Upcoming Appointments
curl -X GET http://localhost:8000/api/mobile/patient/appointments/upcoming/ \
     -H "Authorization: Token <VOTRE_TOKEN>" \
     -H "Content-Type: application/json"

# Test Endpoint Latest Consultation
curl -X GET http://localhost:8000/api/mobile/patient/consultations/latest/ \
     -H "Authorization: Token <VOTRE_TOKEN>" \
     -H "Content-Type: application/json"
```

---

## 3. Message Final pour le Professeur

"Monsieur,

J'ai finalisé l'implémentation de la couche de sécurité et de gestion de session pour l'application mobile **Docdially**.

**Points clés de l'implémentation :**
1. **Persistance Sécurisée :** Utilisation d'AsyncStorage pour conserver les jetons d'authentification.
2. **Interception Réseau :** Mise en place d'intercepteurs Axios qui injectent automatiquement le header `Authorization: Token` dans chaque requête sortante, garantissant l'accès aux données privées.
3. **Gestion d'Expiration :** Le système détecte automatiquement les erreurs `401/403` (sessions expirées ou invalides) et redirige instantanément l'utilisateur vers l'écran de connexion pour assurer une sécurité continue.
4. **Validation :** Les endpoints critiques (`upcoming/` et `latest/`) ont été testés et retournent des données conformes dès que l'utilisateur est authentifié.

Le cycle complet d'authentification (Connexion -> Stockage -> Requête autorisée -> Déconnexion automatique) est désormais totalement opérationnel.

Cordialement,
[Votre Nom]"
