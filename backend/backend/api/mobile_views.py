from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from appointments.models import RendezVous
from appointments.api.serializers import RendezVousSerializer
from billing.models import Facture
from consultations.models import Consultation
from consultations.api.serializers import ConsultationSerializer
from patients.models import Patient
from patients.serializers import PatientSerializer


class PatientProfileMobileAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not hasattr(request.user, 'patient_profile'):
            return Response({'detail': 'Profil patient introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(PatientSerializer(request.user.patient_profile).data)


class PatientUpcomingAppointmentsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        queryset = RendezVous.objects.select_related('patient', 'medecin').filter(
            date_heure__gte=timezone.now(),
            statut='planifie',
        ).order_by('date_heure')
        if request.user.role == 'patient' and hasattr(request.user, 'patient_profile'):
            queryset = queryset.filter(patient=request.user.patient_profile)
        return Response(RendezVousSerializer(queryset, many=True).data)


class PatientPastAppointmentsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        queryset = RendezVous.objects.select_related('patient', 'medecin').filter(
            date_heure__lt=timezone.now(),
        ).order_by('-date_heure')
        if request.user.role == 'patient' and hasattr(request.user, 'patient_profile'):
            queryset = queryset.filter(patient=request.user.patient_profile)
        return Response(RendezVousSerializer(queryset, many=True).data)


class PatientLatestConsultationsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        queryset = Consultation.objects.select_related('patient', 'medecin', 'rendezvous').prefetch_related(
            'ordonnance__lignes__medicament',
        ).order_by('-date')
        if request.user.role == 'patient' and hasattr(request.user, 'patient_profile'):
            queryset = queryset.filter(patient=request.user.patient_profile)
        return Response(ConsultationSerializer(queryset[:10], many=True).data)


class ChatbotVoiceAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        return Response({
            'text': request.data.get('text', ''),
            'language': request.data.get('language', 'fr'),
            'message': 'La transcription vocale est traitée côté application mobile; endpoint prêt pour une intégration STT serveur.',
        })


class AdminDailyStatsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = timezone.localdate()
        return Response({
            'date': today.isoformat(),
            'appointments': RendezVous.objects.filter(date_heure__date=today).count(),
            'consultations': Consultation.objects.filter(date__date=today).count(),
            'new_patients': Patient.objects.filter(created_at__date=today).count(),
            'revenue': float(Facture.objects.filter(date_emission=today, statut='payee').aggregate(total=Sum('montant_total'))['total'] or 0),
        })


class AdminMonthlyStatsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        start = timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        by_day = Consultation.objects.filter(date__gte=start).annotate(day=TruncDate('date')).values('day').annotate(total=Count('id')).order_by('day')
        revenue = Facture.objects.filter(date_emission__gte=start.date(), statut='payee').aggregate(total=Sum('montant_total'))['total'] or 0
        return Response({
            'month': start.strftime('%Y-%m'),
            'consultations': Consultation.objects.filter(date__gte=start).count(),
            'appointments': RendezVous.objects.filter(date_heure__gte=start).count(),
            'revenue': float(revenue),
            'consultations_by_day': [{'date': item['day'].isoformat(), 'total': item['total']} for item in by_day],
        })


class AdminDoctorStatsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        start = timezone.now() - timedelta(days=365)
        rows = Consultation.objects.filter(date__gte=start).values(
            'medecin__id',
            'medecin__first_name',
            'medecin__last_name',
            'medecin__username',
        ).annotate(total=Count('id')).order_by('-total')
        return Response([
            {
                'id': item['medecin__id'],
                'name': f"Dr. {item['medecin__first_name']} {item['medecin__last_name']}".strip() or item['medecin__username'],
                'consultations': item['total'],
            }
            for item in rows
        ])
