# backend/backend/urls.py
# pyrefly: ignore [missing-import]
from django.contrib import admin
# pyrefly: ignore [missing-import]
from django.urls import include, path
# pyrefly: ignore [missing-import]
from django.conf import settings
# pyrefly: ignore [missing-import]
from django.conf.urls.static import static
# pyrefly: ignore [missing-import]
from django.views.generic import RedirectView
# pyrefly: ignore [missing-import]
from django.http import JsonResponse

# Import direct des vues API depuis users.api
from users.api.views import RegisterAPIView, LoginAPIView, UserProfileAPIView

def api_root(request):
    return JsonResponse({
        'message': 'API Cabinet Médical',
        'endpoints': {
            'api/auth/register/': 'POST - Créer un compte',
            'api/auth/login/': 'POST - Se connecter',
            'api/auth/profile/': 'GET - Profil utilisateur',
        }
    })

urlpatterns = [
    # Redirections
    path('accounts/login/', RedirectView.as_view(url='/login/', permanent=False)),
    path('accounts/', RedirectView.as_view(url='/login/', permanent=False)),
    
    # Admin Django
    path('admin/', admin.site.urls),
    
    # ============ API REST (DRF) ============
    path('api/', include('backend.api_urls')),
    
    # ============ Vues web ============
    path('', include('dashboard.urls')),
    path('consultations/', include('consultations.urls')),
    path('patients/', include('patients.urls')),
    path('', include('users.urls')),
    path('appointments/', include('appointments.urls')),
    path('billing/', include('billing.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)