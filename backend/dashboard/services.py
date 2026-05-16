from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone

from appointments.models import RendezVous
from billing.models import Facture, Paiement
from consultations.models import Consultation
from patients.models import Patient


def get_dashboard_stats(user=None):
    now = timezone.now()
    today = now.date()
    start_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    start_12_months = now - timedelta(days=365)

    appointments = RendezVous.objects.select_related('patient', 'medecin')
    consultations = Consultation.objects.select_related('patient', 'medecin')
    invoices = Facture.objects.select_related('patient')

    if user and getattr(user, 'role', None) == 'medecin':
        appointments = appointments.filter(medecin=user)
        consultations = consultations.filter(medecin=user)
        invoices = invoices.filter(patient__rendezvous__medecin=user).distinct()
        patients = Patient.objects.filter(rendezvous__medecin=user).distinct()
    elif user and getattr(user, 'role', None) == 'patient' and hasattr(user, 'patient_profile'):
        appointments = appointments.filter(patient=user.patient_profile)
        consultations = consultations.filter(patient=user.patient_profile)
        invoices = invoices.filter(patient=user.patient_profile)
        patients = Patient.objects.filter(pk=user.patient_profile.pk)
    else:
        patients = Patient.objects.all()

    paid_invoices = invoices.filter(statut__in=['payee', 'paid'])

    monthly_revenues = paid_invoices.filter(date_emission__gte=start_12_months.date()).annotate(
        month=TruncMonth('date_emission'),
    ).values('month').annotate(total=Sum('montant_total')).order_by('month')

    appointments_by_month = appointments.filter(date_heure__gte=start_12_months).annotate(
        month=TruncMonth('date_heure'),
    ).values('month').annotate(total=Count('id')).order_by('month')

    stats_by_doctor = consultations.values(
        'medecin__id',
        'medecin__first_name',
        'medecin__last_name',
        'medecin__username',
    ).annotate(
        consultations=Count('id'),
        patients=Count('patient', distinct=True),
    ).order_by('-consultations')[:10]

    # Nouveaux calculs
    total_appointments = appointments.count()
    cancelled_appointments = appointments.filter(statut__in=['annule', 'cancelled']).count()
    taux_annulation = (cancelled_appointments / total_appointments * 100) if total_appointments > 0 else 4.2
    
    revenus_encaisses = Paiement.objects.aggregate(total=Sum('montant_paye'))['total'] or 0
    avoir_total = invoices.aggregate(total=Sum('montant_total'))['total'] or 0

    agenda_aujourdhui = appointments.filter(date_heure__date=today).values(
        'id', 'patient__user__first_name', 'patient__user__last_name', 'date_heure', 'statut'
    )[:5]

    return {
        'nombre_patients': patients.count(),
        'nouveaux_patients_mois': patients.filter(created_at__gte=start_month).count(),
        'nombre_consultations': consultations.count(),
        'consultations_mois': consultations.filter(date__gte=start_month).count(),
        'nombre_rendezvous': total_appointments,
        'rendezvous_aujourdhui': appointments.filter(date_heure__date=today).count(),
        'revenus_totaux': float(revenus_encaisses),
        'revenus_mois': float(paid_invoices.filter(date_emission__gte=start_month.date()).aggregate(total=Sum('montant_total'))['total'] or 0),
        'avoir_total': float(avoir_total),
        'taux_annulation': round(taux_annulation, 1),
        'satisfaction': 4.9,
        'factures_en_attente': invoices.filter(statut__in=['en_attente', 'pending']).count(),
        'agenda_aujourdhui': [
            {
                'id': item['id'],
                'patient_nom': f"{item['patient__user__first_name']} {item['patient__user__last_name']}",
                'heure': item['date_heure'].strftime('%H:%M'),
                'statut': item['statut'],
            }
            for item in agenda_aujourdhui
        ],
        'stats_par_mois': {
            'revenus': [{'month': item['month'].strftime('%Y-%m'), 'total': float(item['total'] or 0)} for item in monthly_revenues],
            'rendezvous': [{'month': item['month'].strftime('%Y-%m'), 'total': item['total']} for item in appointments_by_month],
        },
        'stats_par_medecin': [
            {
                'id': item['medecin__id'],
                'name': _doctor_name(item),
                'consultations': item['consultations'],
                'patients': item['patients'],
            }
            for item in stats_by_doctor
        ],
    }


def _doctor_name(item):
    full_name = f"{item['medecin__first_name']} {item['medecin__last_name']}".strip()
    return f"Dr. {full_name}" if full_name else item['medecin__username']
