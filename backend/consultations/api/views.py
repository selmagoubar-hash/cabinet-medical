from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from consultations.ai_service import MedicalChatbotService
from consultations.api.permissions import IsDoctorOrReadOnly
from consultations.models import Consultation, Medicament, Ordonnance
from users.permissions import IsOwnerOrStaff
from .serializers import ConsultationSerializer, MedicamentSerializer, OrdonnanceSerializer


class ConsultationViewSet(viewsets.ModelViewSet):
    serializer_class = ConsultationSerializer
    permission_classes = [permissions.IsAuthenticated, IsDoctorOrReadOnly, IsOwnerOrStaff]

    def get_queryset(self):
        user = self.request.user
        queryset = Consultation.objects.select_related(
            'rendezvous',
            'medecin',
            'patient',
            'patient__user',
        ).prefetch_related(
            'ordonnance__lignes__medicament',
        ).order_by('-date')

        if user.is_staff or user.role in {'admin', 'secretaire'}:
            return queryset
        if user.role == 'medecin':
            return queryset.filter(medecin=user)
        if user.role == 'patient' and hasattr(user, 'patient_profile'):
            return queryset.filter(patient=user.patient_profile)
        return queryset.none()

    @action(detail=True, methods=['get'], url_path='ordonnance')
    def ordonnance(self, request, pk=None):
        consultation = self.get_object()
        ordonnance = get_object_or_404(
            Ordonnance.objects.prefetch_related('lignes__medicament'),
            consultation=consultation,
        )
        return Response(OrdonnanceSerializer(ordonnance, context=self.get_serializer_context()).data)

    @action(detail=False, methods=['get'], url_path='ordonnance/(?P<ordonnance_id>[^/.]+)')
    def get_ordonnance_advice(self, request, ordonnance_id=None):
        ordonnance = get_object_or_404(
            Ordonnance.objects.select_related('consultation__patient__user', 'consultation__medecin').prefetch_related('lignes__medicament'),
            id=ordonnance_id,
        )
        self.check_object_permissions(request, ordonnance.consultation)
        return Response(MedicalChatbotService.get_prescription_advice(ordonnance))

    @action(detail=False, methods=['post'], url_path='ordonnance/(?P<ordonnance_id>[^/.]+)/ask')
    def ask_question_ordonnance(self, request, ordonnance_id=None):
        ordonnance = get_object_or_404(
            Ordonnance.objects.select_related('consultation__patient__user', 'consultation__medecin').prefetch_related('lignes__medicament'),
            id=ordonnance_id,
        )
        self.check_object_permissions(request, ordonnance.consultation)
        question = request.data.get('question', '').strip()
        if not question:
            return Response({'error': 'La question est requise'}, status=status.HTTP_400_BAD_REQUEST)
        reponse = MedicalChatbotService.ask_question(question, ordonnance)
        return Response({'question': question, 'reponse': reponse, 'answer': reponse})

    @action(detail=False, methods=['get'], url_path='latest')
    def latest(self, request):
        user = request.user
        
        if user.role == 'admin':
            latest = Consultation.objects.all().order_by('-date').first()
        elif hasattr(user, 'patient_profile'):
            latest = Consultation.objects.filter(
                patient=user.patient_profile
            ).order_by('-date').first()
        else:
            return Response({'detail': 'Accès refusé : Profil patient non trouvé'}, status=status.HTTP_403_FORBIDDEN)
        
        if not latest:
            return Response({'detail': 'Aucune consultation trouvée'}, status=status.HTTP_404_NOT_FOUND)
            
        return Response(self.get_serializer(latest).data)


class MedicamentViewSet(viewsets.ModelViewSet):
    queryset = Medicament.objects.all().order_by('nom')
    serializer_class = MedicamentSerializer
    permission_classes = [permissions.IsAuthenticated]
