# Docdially - Checklist sécurité production

## Authentification
- [ ] Remplacer le token de démonstration par l'API `POST /api/auth/login/`.
- [ ] Stocker les refresh tokens en cookie `HttpOnly`, `Secure`, `SameSite=Strict`.
- [ ] Activer la 2FA obligatoire pour médecins, admins et secrétaires.
- [ ] Appliquer la limite de 5 tentatives puis blocage 15 minutes côté serveur.
- [ ] Journaliser `LOGIN_SUCCESS`, `LOGIN_FAILED` et `LOGOUT` côté serveur.

## Sessions
- [ ] Conserver le timeout d'inactivité à 15 minutes.
- [ ] Révoquer les tokens à la déconnexion et à l'expiration de session.
- [ ] Afficher la dernière connexion réelle depuis le backend.
- [ ] Empêcher la réutilisation de tokens après changement de mot de passe.

## Données médicales
- [ ] Masquer email, téléphone, identifiants et données médicales sensibles dans les listes.
- [ ] Chiffrer les champs sensibles au repos côté backend.
- [ ] Protéger les exports CSV/PDF par rôle, confirmation et audit.
- [ ] Ne jamais stocker de dossier médical complet dans `localStorage`.
- [ ] Valider la conformité RGPD et loi marocaine 09-08 avec la CNDP.

## Audit
- [ ] Envoyer `PATIENT_*`, `APPOINTMENT_*`, `MEDICAL_DATA_*`, `EXPORT_DATA` et `PRINT_DOCUMENT` au backend.
- [ ] Horodater les événements en UTC et conserver l'identifiant utilisateur serveur.
- [ ] Rendre les logs immuables côté serveur.
- [ ] Prévoir une politique de rétention documentée.

## Frontend
- [ ] Définir `VITE_API_URL` et `VITE_ENCRYPTION_KEY` par environnement.
- [ ] Désactiver les données mockées avant mise en production.
- [ ] Ajouter une CSP stricte, `X-Frame-Options` et `Referrer-Policy`.
- [ ] Code-splitter les routes lourdes si le bundle dépasse la cible.
- [ ] Tester les routes avec les rôles `ADMIN`, `DOCTOR`, `SECRETARY`, `PATIENT`.
