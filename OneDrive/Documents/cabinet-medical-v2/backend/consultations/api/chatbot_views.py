# consultations/api/chatbot_views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.shortcuts import get_object_or_404
from consultations.models import Ordonnance
from consultations.ai_service import MedicalChatbotService

class ChatbotAdviceAPIView(APIView):
    """API pour le chatbot médical"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, ordonnance_id):
        """Récupère les conseils pour l'ordonnance"""
        ordonnance = get_object_or_404(Ordonnance, id=ordonnance_id)
        
        # Vérifier que l'utilisateur a le droit
        user = request.user
        if user.role == 'patient':
            if ordonnance.consultation.patient.user != user:
                return Response({'error': 'Accès non autorisé'}, status=status.HTTP_403_FORBIDDEN)
        
        conseils = MedicalChatbotService.get_prescription_advice(ordonnance)
        return Response(conseils, status=status.HTTP_200_OK)
    
    def post(self, request, ordonnance_id):
        """Pose une question au chatbot"""
        ordonnance = get_object_or_404(Ordonnance, id=ordonnance_id)
        question = request.data.get('question', '').strip()
        
        if not question:
            return Response({'error': 'La question est requise'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Vérifier que l'utilisateur a le droit
        user = request.user
        if user.role == 'patient':
            if ordonnance.consultation.patient.user != user:
                return Response({'error': 'Accès non autorisé'}, status=status.HTTP_403_FORBIDDEN)
        
        reponse = MedicalChatbotService.ask_question(question, ordonnance)
        
        return Response({
            'question': question,
            'reponse': reponse
        }, status=status.HTTP_200_OK)