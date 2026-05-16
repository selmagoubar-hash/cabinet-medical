from rest_framework import generics, permissions

from consultations.models import Ordonnance
from prescriptions.serializers import OrdonnanceSerializer


class OrdonnanceListAPIView(generics.ListAPIView):
    serializer_class = OrdonnanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not hasattr(user, 'patient_profile'):
            return Ordonnance.objects.none()
        return (
            Ordonnance.objects.select_related(
                'consultation',
                'consultation__patient',
                'consultation__medecin',
            )
            .prefetch_related('lignes__medicament')
            .filter(consultation__patient=user.patient_profile)
            .order_by('-date')
        )
