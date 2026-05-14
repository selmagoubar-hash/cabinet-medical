from decimal import Decimal

from django.test import TestCase

from billing.models import Facture, Paiement
from patients.models import Patient


class BillingSignalTests(TestCase):
    def test_invoice_is_marked_paid_when_payments_cover_total(self):
        patient = Patient.objects.create(first_name='Ali', last_name='Billing', email='ali@example.com')
        invoice = Facture.objects.create(patient=patient, montant_total=Decimal('300.00'))

        Paiement.objects.create(facture=invoice, montant_paye=Decimal('300.00'))
        invoice.refresh_from_db()

        self.assertEqual(invoice.statut, 'payee')
        self.assertEqual(invoice.status, 'paid')
