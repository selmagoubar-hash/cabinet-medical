from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from dashboard.services import get_dashboard_stats


class DashboardStatsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(get_dashboard_stats(request.user))


class AdvancedDashboardStatsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        stats = get_dashboard_stats(request.user)
        return Response({
            'revenues_by_month': stats['stats_par_mois']['revenus'],
            'appointments_by_month': stats['stats_par_mois']['rendezvous'],
            'top_medecins': stats['stats_par_medecin'],
        })


class AuditLogAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Pour le moment, renvoie une liste vide ou des données simulées
        # En production, cela interrogera une table AuditLog
        return Response([])
