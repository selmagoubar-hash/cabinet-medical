from rest_framework import viewsets, permissions
from rest_framework import filters
from django.db import models
from patients.models import Patient
from patients.serializers import PatientSerializer
from users.permissions import IsOwnerOrStaff

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().order_by('-created_at')
    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrStaff]
    filter_backends = [filters.SearchFilter]
    search_fields = ['first_name', 'last_name', 'email']

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset().select_related('user')
        if user.role == 'patient' and hasattr(user, 'patient_profile'):
            queryset = queryset.filter(pk=user.patient_profile.pk)
        elif user.role == 'medecin':
            queryset = queryset.filter(
                models.Q(rendezvous__medecin=user) |
                models.Q(consultations__medecin=user)
            ).distinct()
        elif user.role not in {'admin', 'secretaire'} and not user.is_staff:
            queryset = queryset.none()
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search) |
                models.Q(email__icontains=search)
            )
        return queryset
