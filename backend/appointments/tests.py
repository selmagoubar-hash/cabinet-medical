from datetime import timedelta

from django.test import override_settings
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from appointments.models import RendezVous
from patients.models import Patient
from users.models import CustomUser
from appointments.services.notification_service import NotificationService


class AppointmentSecurityTests(APITestCase):
    def setUp(self):
        self.doctor = CustomUser.objects.create_user(username='doctor', password='pass', role='medecin')
        self.patient_user = CustomUser.objects.create_user(username='patient', password='pass', role='patient')
        self.other_user = CustomUser.objects.create_user(username='other', password='pass', role='patient')
        self.patient = Patient.objects.create(user=self.patient_user, first_name='A', last_name='Patient', email='a@example.com')
        self.other_patient = Patient.objects.create(user=self.other_user, first_name='B', last_name='Patient', email='b@example.com')
        self.rdv = RendezVous.objects.create(
            patient=self.patient,
            medecin=self.doctor,
            date_heure=timezone.now() + timedelta(days=1),
            motif='Controle',
        )
        RendezVous.objects.create(
            patient=self.other_patient,
            medecin=self.doctor,
            date_heure=timezone.now() + timedelta(days=2),
            motif='Autre',
        )

    def test_patient_sees_only_own_appointments(self):
        self.client.force_authenticate(self.patient_user)
        response = self.client.get('/api/rendez-vous/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['patient'], self.patient.id)

    def test_confirm_appointment(self):
        self.client.force_authenticate(self.doctor)
        response = self.client.post(f'/api/rendez-vous/{self.rdv.id}/confirm/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['status'], 'confirmed')

    def test_cancel_appointment(self):
        self.client.force_authenticate(self.doctor)
        response = self.client.post(f'/api/rendez-vous/{self.rdv.id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['status'], 'cancelled')

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_notification_email_service(self):
        sent = NotificationService.send_email('Test', 'Message', ['patient@example.com'])
        self.assertTrue(sent)

    def test_notification_sms_service_handles_phone(self):
        self.assertTrue(NotificationService.send_sms('0612345678', 'Rappel rendez-vous'))
