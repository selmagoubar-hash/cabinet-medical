from datetime import datetime, timedelta
from django.utils import timezone
from appointments.models import Disponibilite, RendezVous
from patients.models import Patient
from users.models import CustomUser

from datetime import datetime, timedelta
from django.utils import timezone
from appointments.models import Disponibilite, RendezVous
from patients.models import Patient
from users.models import CustomUser

def _parse_date(value):
    if hasattr(value, 'weekday'):
        return value
    return datetime.strptime(value, '%Y-%m-%d').date()

def _aware_datetime(day, hour):
    return timezone.make_aware(datetime.combine(day, hour), timezone.get_current_timezone())

def get_available_slots(medecin_id, date_value):
    day = _parse_date(date_value)
    availabilities = Disponibilite.objects.filter(
        medecin_id=medecin_id,
        jour_semaine=day.weekday(),
        actif=True
    )
    
    reserved = set(
        RendezVous.objects.filter(
            medecin_id=medecin_id,
            date_heure__date=day,
        ).exclude(statut='annule').values_list('date_heure', flat=True)
    )
    
    slots = []
    for availability in availabilities:
        current = _aware_datetime(day, availability.heure_debut)
        end = _aware_datetime(day, availability.heure_fin)
        step = timedelta(minutes=availability.duree_creneau)
        while current + step <= end:
            if current >= timezone.now() and current not in reserved:
                slots.append({
                    'datetime': current.isoformat(),
                    'time': current.strftime('%H:%M'),
                    'duration_minutes': availability.duree_creneau,
                })
            current += step
    
    return sorted(slots, key=lambda slot: slot['datetime'])

def suggest_best_slots(medecin_id, date_value, limit=3):
    slots = get_available_slots(medecin_id, date_value)
    return slots[:limit]

def auto_schedule(patient_id, medecin_id, date_value, motif=''):
    print(f"Auto-schedule appelé avec: patient={patient_id}, medecin={medecin_id}, date={date_value}")
    
    slots = get_available_slots(medecin_id, date_value)
    print(f"Créneaux disponibles: {len(slots)}")
    
    if not slots:
        return None
    
    try:
        patient = Patient.objects.get(pk=patient_id)
        medecin = CustomUser.objects.get(pk=medecin_id, role='medecin')
        scheduled_at = datetime.fromisoformat(slots[0]['datetime'])
        
        rendezvous = RendezVous.objects.create(
            patient=patient,
            medecin=medecin,
            date_heure=scheduled_at,
            motif=motif,
            statut='planifie'
        )
        print(f"Rendez-vous créé: {rendezvous.id}")
        return rendezvous
    except Exception as e:
        print(f"Erreur dans auto_schedule: {e}")
        return None