import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


class NotificationService:
    @staticmethod
    def send_email(subject, message, recipients):
        recipients = [email for email in recipients if email]
        if not recipients:
            return False
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipients,
            fail_silently=False,
        )
        return True

    @staticmethod
    def send_sms(phone, message):
        if not phone:
            return False
        logger.info('sms_notification_queued', extra={'phone': phone, 'message': message[:80]})
        return True

    @staticmethod
    def send_push(token, title, body, data=None):
        if not token:
            return False
        try:
            import firebase_admin
            from firebase_admin import messaging

            if not firebase_admin._apps:
                firebase_admin.initialize_app()
            messaging.send(messaging.Message(
                notification=messaging.Notification(title=title, body=body),
                token=token,
                data={key: str(value) for key, value in (data or {}).items()},
            ))
            return True
        except Exception:
            logger.exception('firebase_push_failed')
            return False

    @classmethod
    def notify_appointment(cls, rendezvous, event='confirmed'):
        patient = rendezvous.patient
        subject = 'Rendez-vous confirmé' if event == 'confirmed' else 'Rendez-vous annulé'
        message = f'{subject}: {rendezvous.date_heure:%d/%m/%Y %H:%M} avec Dr. {rendezvous.medecin.get_full_name() or rendezvous.medecin.username}.'
        cls.send_email(subject, message, [patient.email])
        cls.send_sms(patient.phone, message)
        token = getattr(getattr(patient, 'user', None), 'fcm_token', None)
        cls.send_push(token, subject, message, {'appointment_id': rendezvous.id, 'event': event})


try:
    from celery import shared_task

    @shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
    def send_appointment_notification_task(self, rendezvous_id, event='confirmed'):
        from appointments.models import RendezVous

        rendezvous = RendezVous.objects.select_related('patient', 'patient__user', 'medecin').get(pk=rendezvous_id)
        NotificationService.notify_appointment(rendezvous, event)
        return True
except Exception:
    send_appointment_notification_task = None
