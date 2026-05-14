import logging

from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from appointments.models import RendezVous
from appointments.scheduling_service import auto_schedule, get_available_slots, suggest_best_slots
from appointments.serializers import RendezVousSerializer
from appointments.services import send_appointment_cancellation_email, send_appointment_confirmation_email
from users.permissions import IsOwnerOrStaff

logger = logging.getLogger(__name__)


class RendezVousViewSet(viewsets.ModelViewSet):
    serializer_class = RendezVousSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrStaff]

    def get_queryset(self):
        user = self.request.user
        queryset = RendezVous.objects.select_related(
            'patient',
            'patient__user',
            'medecin',
        ).order_by('date_heure')

        if user.is_staff or user.role in {'admin', 'secretaire'}:
            return queryset
        if user.role == 'medecin':
            return queryset.filter(medecin=user)
        if user.role == 'patient' and hasattr(user, 'patient_profile'):
            return queryset.filter(patient=user.patient_profile)
        return queryset.none()

    @action(detail=True, methods=['post'], url_path='confirm')
    def confirm(self, request, pk=None):
        rendezvous = self.get_object()
        rendezvous.statut = 'planifie'
        rendezvous.save(update_fields=['statut'])

        try:
            send_appointment_confirmation_email(rendezvous)
        except Exception:
            logger.exception('appointment_confirmation_email_failed', extra={'appointment_id': rendezvous.id})

        logger.info('appointment_confirmed', extra={'appointment_id': rendezvous.id, 'user_id': request.user.id})
        return Response({
            'success': True,
            'message': 'Rendez-vous confirmé',
            'status': 'confirmed',
            'rendezvous': self.get_serializer(rendezvous).data,
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel(self, request, pk=None):
        rendezvous = self.get_object()
        rendezvous.statut = 'annule'
        rendezvous.save(update_fields=['statut'])

        try:
            send_appointment_cancellation_email(rendezvous)
        except Exception:
            logger.exception('appointment_cancellation_email_failed', extra={'appointment_id': rendezvous.id})

        logger.info('appointment_cancelled', extra={'appointment_id': rendezvous.id, 'user_id': request.user.id})
        return Response({
            'success': True,
            'message': 'Rendez-vous annulé',
            'status': 'cancelled',
            'rendezvous': self.get_serializer(rendezvous).data,
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='available-slots')
    def available_slots(self, request):
        medecin_id = request.query_params.get('medecin')
        date_value = request.query_params.get('date')
        if not medecin_id or not date_value:
            return Response(
                {'detail': 'medecin and date query parameters are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            slots = get_available_slots(medecin_id, date_value)
            suggestions = suggest_best_slots(medecin_id, date_value)
        except Exception as exc:
            logger.exception('available_slots_failed')
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'slots': slots, 'suggestions': suggestions})

    @action(detail=False, methods=['post'], url_path='auto-schedule')
    def auto_schedule(self, request):
        patient_id = request.data.get('patient')
        medecin_id = request.data.get('medecin')
        date_value = request.data.get('date')
        motif = request.data.get('motif', '')

        if not patient_id or not medecin_id or not date_value:
            return Response(
                {'detail': 'patient, medecin and date fields are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        rendezvous = auto_schedule(
            patient_id=patient_id,
            medecin_id=medecin_id,
            date_value=date_value,
            motif=motif,
        )
        if rendezvous is None:
            return Response(
                {'detail': 'Aucun créneau disponible pour cette date.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            send_appointment_confirmation_email(rendezvous)
        except Exception:
            logger.exception('auto_schedule_email_failed', extra={'appointment_id': rendezvous.id})

        return Response(self.get_serializer(rendezvous).data, status=status.HTTP_201_CREATED)
