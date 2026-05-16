const axios = require('axios');

// Simulation simple pour Node.js
const PC_IP = '192.168.1.100'; // Changez ceci pour tester votre IP locale
const BASE_URL = `http://${PC_IP}:8000/api`;

console.log(`--- Vérification Connectivité Backend ---`);
console.log(`URL ciblée : ${BASE_URL}`);

axios.get(`${BASE_URL}/dashboard/stats/`)
  .then(res => {
    console.log("✅ Django est accessible !");
    console.log("Données du Dashboard reçues avec succès.");
  })
  .catch(err => {
    console.log("❌ Impossible de joindre Django.");
    console.log("Erreur :", err.message);
    console.log("\nConseils :");
    console.log("1. Vérifiez que Django tourne avec 'runserver 0.0.0.0:8000'");
    console.log("2. Vérifiez que votre IP locale est bien " + PC_IP);
    console.log("3. Désactivez temporairement le pare-feu Windows pour tester.");
  });
