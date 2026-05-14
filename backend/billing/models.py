from django.db import models
from django.db.models import Sum
from django.db.models.signals import post_save
from django.dispatch import receiver

from patients.models import Patient


class Facture(models.Model):
    STATUT_CHOICES = (
        ('en_attente', 'En attente'),
        ('payee', 'Payée'),
        ('pending', 'Pending'),
        ('paid', 'Paid'),
    )
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='factures')
    montant_total = models.DecimalField(max_digits=10, decimal_places=2)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente')
    date_emission = models.DateField(auto_now_add=True)

    @property
    def status(self):
        return 'paid' if self.statut in {'payee', 'paid'} else 'pending'

    def __str__(self):
        return f"Facture #{self.id} de {self.patient}"


class Paiement(models.Model):
    facture = models.ForeignKey(Facture, on_delete=models.CASCADE, related_name='paiements')
    montant_paye = models.DecimalField(max_digits=10, decimal_places=2)
    date_paiement = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"Paiement de {self.montant_paye} pour facture #{self.facture.id}"


@receiver(post_save, sender=Paiement)
def mark_invoice_paid_when_payment_confirmed(sender, instance, **kwargs):
    facture = instance.facture
    total_paid = facture.paiements.aggregate(total=Sum('montant_paye'))['total'] or 0
    if total_paid >= facture.montant_total and facture.statut not in {'payee', 'paid'}:
        facture.statut = 'payee'
        facture.save(update_fields=['statut'])
