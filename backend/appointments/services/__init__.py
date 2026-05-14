from django.conf import settings
from django.core.mail import send_mail


def send_appointment_confirmation_email(rendezvous):
    subject = f"Confirmation de votre rendez-vous du {rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')}"
    message = f"""
Bonjour {rendezvous.patient.first_name} {rendezvous.patient.last_name},

Votre rendez-vous avec Dr. {rendezvous.medecin.last_name} est confirmé pour le
{rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')}.

Motif: {rendezvous.motif}

Cordialement,
Le cabinet médical
"""
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [rendezvous.patient.email])


def send_appointment_cancellation_email(rendezvous):
    subject = f"Annulation de votre rendez-vous du {rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')}"
    message = f"""
Bonjour {rendezvous.patient.first_name} {rendezvous.patient.last_name},

Votre rendez-vous avec Dr. {rendezvous.medecin.last_name} du
{rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')} a été annulé.

Cordialement,
Le cabinet médical
"""
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [rendezvous.patient.email])
