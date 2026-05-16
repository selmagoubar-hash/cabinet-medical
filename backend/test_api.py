import requests
import sys

# Configuration
BASE_URL = "http://localhost:8000/api"

def get_token():
    print("--- Authentification ---")
    username = input("Username: ")
    password = input("Password: ")
    try:
        response = requests.post(f"{BASE_URL}/auth/login/", json={
            "username": username,
            "password": password
        })
        if response.status_code == 200:
            token = response.json().get('token')
            print(f"✅ Token récupéré avec succès.")
            return token
        else:
            print(f"❌ Échec de l'authentification: {response.status_code}")
            print(response.json())
            sys.exit(1)
    except Exception as e:
        print(f"❌ Erreur connexion: {str(e)}")
        sys.exit(1)

def test_endpoint(name, path, token):
    print(f"\n--- Test: {name} ---")
    headers = {"Authorization": f"Token {token}"}
    try:
        response = requests.get(f"{BASE_URL}{path}", headers=headers)
        if response.status_code == 200:
            print(f"✅ SUCCESS: {path}")
            data = response.json()
            if isinstance(data, list):
                print(f"   Items trouvés: {len(data)}")
            else:
                print(f"   Données reçues: {list(data.keys())}")
        else:
            print(f"❌ FAILED: {path} (Status: {response.status_code})")
            print(f"   Détail: {response.text}")
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")

if __name__ == "__main__":
    token = get_token()
    
    # Exécution des tests
    test_endpoint("Rendez-vous à venir", "/mobile/patient/appointments/upcoming/", token)
    test_endpoint("Dernière Consultation", "/mobile/patient/consultations/latest/", token)
    test_endpoint("Statistiques Dashboard", "/dashboard/stats/", token)
    
    print("\nTests terminés.")
