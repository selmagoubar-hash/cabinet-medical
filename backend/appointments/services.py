# appointments/services.py
from django.core.mail import send_mail
from django.conf import settings

def send_appointment_confirmation_email(rendezvous):
    """Envoyer un email de confirmation"""
    try:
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
    except Exception as e:
        print(f"Erreur envoi email: {e}")

def send_appointment_cancellation_email(rendezvous):
    """Envoyer un email d'annulation"""
    try:
        subject = f"Annulation de votre rendez-vous du {rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')}"
        message = f"""
        Bonjour {rendezvous.patient.first_name} {rendezvous.patient.last_name},
        
        Votre rendez-vous avec Dr. {rendezvous.medecin.last_name} du 
        {rendezvous.date_heure.strftime('%d/%m/%Y à %H:%M')} a été annulé.
        
        Cordialement,
        Le cabinet médical
        """
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [rendezvous.patient.email])
    except Exception as e:
        print(f"Erreur envoi email: {e}")