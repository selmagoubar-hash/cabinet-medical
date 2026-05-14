from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from consultations.models import Consultation, Medicament, Ordonnance
from .serializers import ConsultationSerializer, MedicamentSerializer, OrdonnanceSerializer


from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from consultations.models import Consultation, Ordonnance
from .serializers import ConsultationSerializer
from consultations.ai_service import MedicalChatbotService

class ConsultationViewSet(viewsets.ModelViewSet):
    queryset = Consultation.objects.all()
    serializer_class = ConsultationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'medecin':
            return Consultation.objects.filter(medecin=user)
        elif user.role == 'patient' and hasattr(user, 'patient_profile'):
            return Consultation.objects.filter(patient=user.patient_profile)
        return Consultation.objects.all()
    
    @action(detail=False, methods=['get'], url_path='ordonnance/(?P<ordonnance_id>[^/.]+)')
    def get_ordonnance_advice(self, request, ordonnance_id=None):
        """Récupérer les conseils pour une ordonnance"""
        try:
            ordonnance = Ordonnance.objects.get(id=ordonnance_id)
            conseils = MedicalChatbotService.get_prescription_advice(ordonnance)
            return Response(conseils)
        except Ordonnance.DoesNotExist:
            return Response({'error': 'Ordonnance non trouvée'}, status=404)
    
    @action(detail=False, methods=['post'], url_path='ordonnance/(?P<ordonnance_id>[^/.]+)/ask')
    def ask_question_ordonnance(self, request, ordonnance_id=None):
        """Poser une question sur une ordonnance"""
        try:
            ordonnance = Ordonnance.objects.get(id=ordonnance_id)
            question = request.data.get('question', '')
            reponse = MedicalChatbotService.ask_question(question, ordonnance)
            return Response({'question': question, 'reponse': reponse})
        except Ordonnance.DoesNotExist:
            return Response({'error': 'Ordonnance non trouvée'}, status=404)


class MedicamentViewSet(viewsets.ModelViewSet):
    queryset = Medicament.objects.all()
    serializer_class = MedicamentSerializer
    permission_classes = [permissions.IsAuthenticated]
