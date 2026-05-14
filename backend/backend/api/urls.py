from django.urls import path, include
from rest_framework import permissions, viewsets
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from consultations.api.views import ConsultationViewSet, MedicamentViewSet
from consultations.api.chatbot_views import ChatbotAdviceAPIView, ChatbotAskAPIView
from patients.api.views import PatientViewSet
from appointments.api.views import RendezVousViewSet
from appointments.api.serializers import DisponibiliteSerializer
from appointments.models import Disponibilite
from billing.api.views import FactureViewSet
from dashboard.api.views import DashboardStatsAPIView
from users.api.views import RegisterAPIView, LoginAPIView, UserProfileAPIView, UserViewSet
from backend.api.mobile_views import (
    AdminDailyStatsAPIView,
    AdminDoctorStatsAPIView,
    AdminMonthlyStatsAPIView,
    ChatbotVoiceAPIView,
    PatientLatestConsultationsAPIView,
    PatientPastAppointmentsAPIView,
    PatientProfileMobileAPIView,
    PatientUpcomingAppointmentsAPIView,
)


class DisponibiliteViewSet(viewsets.ModelViewSet):
    queryset = Disponibilite.objects.select_related('medecin').all()
    serializer_class = DisponibiliteSerializer
    permission_classes = [permissions.IsAuthenticated]

router = DefaultRouter()
router.register(r'consultations', ConsultationViewSet, basename='consultations')
router.register(r'patients', PatientViewSet)
router.register(r'medicaments', MedicamentViewSet)
router.register(r'rendez-vous', RendezVousViewSet, basename='rendez-vous')
router.register(r'factures', FactureViewSet, basename='factures')
router.register(r'users', UserViewSet, basename='users')
router.register(r'disponibilites', DisponibiliteViewSet, basename='disponibilites')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard/stats/', DashboardStatsAPIView.as_view(), name='dashboard_stats'),
    path('chatbot/ask/', ChatbotAskAPIView.as_view(), name='chatbot_ask'),
    path('chatbot/ordonnance/<int:ordonnance_id>/', ChatbotAdviceAPIView.as_view(), name='chatbot_ordonnance'),
    path('auth/register/', RegisterAPIView.as_view(), name='api_register'),
    path('auth/login/', LoginAPIView.as_view(), name='api_login'),
    path('auth/profile/', UserProfileAPIView.as_view(), name='api_profile'),
    path('auth/token/', obtain_auth_token, name='api_token'),
    path('mobile/patient/profile/', PatientProfileMobileAPIView.as_view(), name='mobile_patient_profile'),
    path('mobile/patient/appointments/upcoming/', PatientUpcomingAppointmentsAPIView.as_view(), name='mobile_patient_appointments_upcoming'),
    path('mobile/patient/appointments/past/', PatientPastAppointmentsAPIView.as_view(), name='mobile_patient_appointments_past'),
    path('mobile/patient/consultations/latest/', PatientLatestConsultationsAPIView.as_view(), name='mobile_patient_consultations_latest'),
    path('mobile/patient/chatbot/voice/', ChatbotVoiceAPIView.as_view(), name='mobile_patient_chatbot_voice'),
    path('mobile/admin/stats/daily/', AdminDailyStatsAPIView.as_view(), name='mobile_admin_stats_daily'),
    path('mobile/admin/stats/monthly/', AdminMonthlyStatsAPIView.as_view(), name='mobile_admin_stats_monthly'),
    path('mobile/admin/stats/doctors/', AdminDoctorStatsAPIView.as_view(), name='mobile_admin_stats_doctors'),
]
