
# pyrefly: ignore [missing-import]
from django.urls import path, include
# pyrefly: ignore [missing-import]
from rest_framework.routers import DefaultRouter

from users.api.views import UserViewSet, RegisterAPIView, LoginAPIView, UserProfileAPIView, LogoutAPIView, DoctorListView
from patients.api.views import PatientViewSet
from patients.views import PatientProfileAPIView, TraitementListAPIView
from appointments.api.views import RendezVousViewSet
from appointments.views import PastAppointmentsAPIView
from consultations.api.views import ConsultationViewSet, MedicamentViewSet
from consultations.api.chatbot_views import ChatbotAskAPIView, ChatbotAdviceAPIView
from consultations.views import ConsultationListAPIView
from prescriptions.views import OrdonnanceListAPIView
from billing.api.views import FactureViewSet
from dashboard.api.views import DashboardStatsAPIView, AdvancedDashboardStatsAPIView, AuditLogAPIView

router = DefaultRouter()
router.register('users', UserViewSet, basename='user')
router.register('patients', PatientViewSet, basename='patient')
router.register('rendez-vous', RendezVousViewSet, basename='rendez-vous')
router.register('consultations', ConsultationViewSet, basename='consultation')
router.register('medicaments', MedicamentViewSet, basename='medicament')
router.register('factures', FactureViewSet, basename='facture')

urlpatterns = [
    path('', include(router.urls)),
    
    # Auth
    path('auth/register/', RegisterAPIView.as_view(), name='api_register'),
    path('auth/login/', LoginAPIView.as_view(), name='api_login'),
    path('auth/logout/', LogoutAPIView.as_view(), name='api_logout'),
    path('auth/profile/', UserProfileAPIView.as_view(), name='api_profile'),
    
    # Doctors
    path('medecins/', DoctorListView.as_view(), name='api_medecins'),
    
    # Dashboard & Audit
    path('dashboard/stats/', DashboardStatsAPIView.as_view(), name='dashboard_stats'),
    path('dashboard/charts/', AdvancedDashboardStatsAPIView.as_view(), name='dashboard_charts'),
    path('audit-logs/', AuditLogAPIView.as_view(), name='audit_logs'),
    
    # Billing
    path('billing/stats/', DashboardStatsAPIView.as_view(), name='billing_stats'), # Réutilise DashboardStats pour les revenus

    # Chatbot
    path('chatbot/ask/', ChatbotAskAPIView.as_view(), name='chatbot_ask'),
    path('chatbot/ordonnance/<int:ordonnance_id>/', ChatbotAdviceAPIView.as_view(), name='chatbot_advice'),

    # Mobile API (Shortcuts for Patient App)
    path('mobile/patient/profile/', PatientProfileAPIView.as_view(), name='mobile_patient_profile'),
    path('mobile/patient/appointments/upcoming/', RendezVousViewSet.as_view({'get': 'upcoming'}), name='mobile_upcoming_appointments'),
    path('mobile/patient/appointments/past/', PastAppointmentsAPIView.as_view(), name='mobile_past_appointments'),
    path('patient/traitements/', TraitementListAPIView.as_view(), name='patient_traitements'),
    path('mobile/patient/consultations/', ConsultationListAPIView.as_view(), name='mobile_patient_consultations'),
    path('mobile/patient/consultations/latest/', ConsultationViewSet.as_view({'get': 'latest'}), name='mobile_latest_consultation'),
    path('mobile/patient/ordonnances/', OrdonnanceListAPIView.as_view(), name='mobile_patient_ordonnances'),
]
