from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from appointments.models import RendezVous
from appointments.serializers import RendezVousSerializer
from appointments.scheduling_service import get_available_slots, suggest_best_slots, auto_schedule
from appointments.services import send_appointment_confirmation_email, send_appointment_cancellation_email


class RendezVousViewSet(viewsets.ModelViewSet):
    serializer_class = RendezVousSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = RendezVous.objects.select_related('patient', 'medecin').order_by('date_heure')
        if user.role == 'medecin':
            return queryset.filter(medecin=user)
        if user.role == 'patient' and hasattr(user, 'patient_profile'):
            return queryset.filter(patient=user.patient_profile)
        return queryset

    @action(detail=True, methods=['post'], url_path='confirm')
    def confirm_rendezvous(self, request, pk=None):
        """Confirmer un rendez-vous (POST /api/rendez-vous/{id}/confirm/)"""
        try:
            rendezvous = self.get_object()
            rendezvous.statut = 'planifie'
            rendezvous.save(update_fields=['statut'])
            
            # Envoyer un email de confirmation
            try:
                send_appointment_confirmation_email(rendezvous)
            except Exception as e:
                print(f"Erreur envoi email: {e}")
            
            return Response({
                'status': 'success',
                'message': 'Rendez-vous confirmé',
                'rendezvous': self.get_serializer(rendezvous).data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel_rendezvous(self, request, pk=None):
        """Annuler un rendez-vous (POST /api/rendez-vous/{id}/cancel/)"""
        try:
            rendezvous = self.get_object()
            rendezvous.statut = 'annule'
            rendezvous.save(update_fields=['statut'])
            
            # Envoyer un email d'annulation
            try:
                send_appointment_cancellation_email(rendezvous)
            except Exception as e:
                print(f"Erreur envoi email: {e}")
            
            return Response({
                'status': 'success',
                'message': 'Rendez-vous annulé',
                'rendezvous': self.get_serializer(rendezvous).data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], url_path='available-slots')
    def available_slots(self, request):
        medecin_id = request.query_params.get('medecin')
        date_value = request.query_params.get('date')
        if not medecin_id or not date_value:
            return Response(
                {'detail': 'medecin and date query parameters are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        slots = get_available_slots(medecin_id, date_value)
        suggestions = suggest_best_slots(medecin_id, date_value)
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
            pass
            
        return Response(self.get_serializer(rendezvous).data, status=status.HTTP_201_CREATED)