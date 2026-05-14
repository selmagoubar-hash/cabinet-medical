from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from appointments.models import RendezVous
from consultations.ai_service import MedicalChatbotService
from consultations.models import Consultation, Medicament, Ordonnance
from patients.models import Patient
from users.models import CustomUser


class ConsultationAndChatbotTests(APITestCase):
    def setUp(self):
        self.doctor = CustomUser.objects.create_user(username='doctor2', password='pass', role='medecin')
        self.patient_user = CustomUser.objects.create_user(username='patient2', password='pass', role='patient')
        self.patient = Patient.objects.create(user=self.patient_user, first_name='Sara', last_name='Test', email='sara@example.com')
        rdv = RendezVous.objects.create(patient=self.patient, medecin=self.doctor, date_heure=timezone.now() + timedelta(days=1))
        self.consultation = Consultation.objects.create(
            rendezvous=rdv,
            medecin=self.doctor,
            patient=self.patient,
            diagnostic='Rhume',
        )
        self.ordonnance = Ordonnance.objects.create(consultation=self.consultation, duree_traitement='5 jours')
        med = Medicament.objects.create(nom='Paracétamol')
        self.ordonnance.lignes.create(medicament=med, posologie='1 comprimé matin et soir', duree='5 jours')

    def test_patient_sees_only_own_consultations(self):
        self.client.force_authenticate(self.patient_user)
        response = self.client.get('/api/consultations/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['patient'], self.patient.id)

    def test_chatbot_ask_endpoint(self):
        self.client.force_authenticate(self.patient_user)
        response = self.client.post('/api/chatbot/ask/', {
            'question': 'Quand prendre mon médicament ?',
            'ordonnance_id': self.ordonnance.id,
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('answer', response.data)

    def test_chatbot_supports_darija(self):
        answer = MedicalChatbotService.ask_question('عندي skhana شنو ندير؟')
        self.assertIn('للإرشاد', answer)
