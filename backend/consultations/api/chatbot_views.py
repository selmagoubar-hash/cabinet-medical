from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from consultations.ai_service import MedicalChatbotService
from consultations.models import ChatbotConversation, Ordonnance


class ChatbotAskAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        question = request.data.get('question', '').strip()
        ordonnance_id = request.data.get('ordonnance') or request.data.get('ordonnance_id')

        if not question:
            return Response({'error': 'La question est requise'}, status=status.HTTP_400_BAD_REQUEST)

        ordonnance = None
        if ordonnance_id:
            ordonnance = get_object_or_404(
                Ordonnance.objects.select_related('consultation__patient__user', 'consultation__medecin').prefetch_related('lignes__medicament'),
                id=ordonnance_id,
            )
            if not self._can_access_ordonnance(request.user, ordonnance):
                return Response({'error': 'Accès non autorisé'}, status=status.HTTP_403_FORBIDDEN)

        answer = MedicalChatbotService.ask_question(question, ordonnance)

        if ordonnance and hasattr(request.user, 'patient_profile'):
            ChatbotConversation.objects.create(
                ordonnance=ordonnance,
                patient=request.user.patient_profile,
                question=question,
                reponse=answer,
            )

        return Response({'question': question, 'answer': answer, 'reponse': answer}, status=status.HTTP_200_OK)

    @staticmethod
    def _can_access_ordonnance(user, ordonnance):
        if user.is_staff or user.role in {'admin', 'secretaire'}:
            return True
        if user.role == 'medecin':
            return ordonnance.consultation.medecin_id == user.id
        if user.role == 'patient':
            return ordonnance.consultation.patient.user_id == user.id
        return False


class ChatbotAdviceAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, ordonnance_id):
        ordonnance = get_object_or_404(
            Ordonnance.objects.select_related('consultation__patient__user', 'consultation__medecin').prefetch_related('lignes__medicament'),
            id=ordonnance_id,
        )
        if not ChatbotAskAPIView._can_access_ordonnance(request.user, ordonnance):
            return Response({'error': 'Accès non autorisé'}, status=status.HTTP_403_FORBIDDEN)
        return Response(MedicalChatbotService.get_prescription_advice(ordonnance), status=status.HTTP_200_OK)

    def post(self, request, ordonnance_id):
        data = request.data.copy()
        data['ordonnance_id'] = ordonnance_id
        ask_view = ChatbotAskAPIView()
        ask_view.request = request
        return ask_view.post(request)
