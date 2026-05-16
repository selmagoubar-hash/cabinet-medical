from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from appointments.models import Disponibilite, RendezVous, Traitement


STATUS_API_TO_MODEL = {
    'confirmed': 'planifie',
    'cancelled': 'annule',
    'completed': 'termine',
    'pending': 'planifie',
}

STATUS_MODEL_TO_API = {
    'planifie': 'confirmed',
    'annule': 'cancelled',
    'termine': 'completed',
}


class RendezVousSerializer(serializers.ModelSerializer):
    patient_nom = serializers.SerializerMethodField()
    medecin_nom = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    date_fin = serializers.DateTimeField(required=False, write_only=True)

    class Meta:
        model = RendezVous
        fields = [
            'id', 'patient', 'patient_nom', 'medecin', 'medecin_nom',
            'date_heure', 'date_fin', 'statut', 'status', 'motif', 'reminder_sent'
        ]
        read_only_fields = ['reminder_sent']

    def get_medecin_nom(self, obj):
        return f'Dr. {obj.medecin.get_full_name() or obj.medecin.username}'

    def get_patient_nom(self, obj):
        return str(obj.patient)

    def get_status(self, obj):
        return STATUS_MODEL_TO_API.get(obj.statut, obj.statut)

    def to_internal_value(self, data):
        mutable_data = data.copy()
        if mutable_data.get('status') and not mutable_data.get('statut'):
            mutable_data['statut'] = STATUS_API_TO_MODEL.get(mutable_data['status'], mutable_data['status'])
        return super().to_internal_value(mutable_data)

    def validate(self, attrs):
        instance = self.instance
        start = attrs.get('date_heure') or getattr(instance, 'date_heure', None)
        end = attrs.pop('date_fin', None)
        patient = attrs.get('patient') or getattr(instance, 'patient', None)
        medecin = attrs.get('medecin') or getattr(instance, 'medecin', None)

        if start and start < timezone.now():
            raise serializers.ValidationError({'date_heure': 'Impossible de créer un rendez-vous dans le passé.'})

        if end and start and start >= end:
            raise serializers.ValidationError({'date_fin': 'La date de fin doit être après la date de début.'})

        duration = (end - start) if end and start else timedelta(minutes=30)
        conflict_end = start + duration if start else None

        if start and conflict_end and medecin:
            queryset = RendezVous.objects.filter(
                medecin=medecin,
                statut='planifie',
                date_heure__lt=conflict_end,
                date_heure__gte=start - duration,
            )
            if instance:
                queryset = queryset.exclude(pk=instance.pk)
            if queryset.exists():
                raise serializers.ValidationError('Conflit détecté avec un autre rendez-vous du médecin.')

        if patient and medecin and getattr(patient, 'user_id', None) == getattr(medecin, 'id', None):
            raise serializers.ValidationError('Le patient et le médecin doivent être distincts.')

        return attrs


class PatientPastAppointmentSerializer(serializers.ModelSerializer):
    date = serializers.SerializerMethodField()
    heure = serializers.SerializerMethodField()
    medecin_nom = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = RendezVous
        fields = [
            'id',
            'date_heure',
            'date',
            'heure',
            'medecin_nom',
            'statut',
            'status',
            'motif',
        ]

    def get_date(self, obj):
        return obj.date_heure.date().isoformat()

    def get_heure(self, obj):
        return obj.date_heure.strftime('%H:%M')

    def get_medecin_nom(self, obj):
        return f'Dr. {obj.medecin.get_full_name() or obj.medecin.username}'

    def get_status(self, obj):
        return STATUS_MODEL_TO_API.get(obj.statut, obj.statut)


class AppointmentPastSerializer(PatientPastAppointmentSerializer):
    class Meta(PatientPastAppointmentSerializer.Meta):
        fields = PatientPastAppointmentSerializer.Meta.fields


class TraitementSerializer(serializers.ModelSerializer):
    medicament_nom = serializers.CharField(source='nom_medicament', read_only=True)
    rappel = serializers.TimeField(format='%H:%M', required=False, allow_null=True)

    class Meta:
        model = Traitement
        fields = [
            'id',
            'patient',
            'nom_medicament',
            'medicament_nom',
            'posologie',
            'duree',
            'instructions',
            'rappel',
            'actif',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['patient', 'created_at', 'updated_at']


class DisponibiliteSerializer(serializers.ModelSerializer):
    medecin_nom = serializers.SerializerMethodField()

    class Meta:
        model = Disponibilite
        fields = [
            'id', 'medecin', 'medecin_nom', 'jour_semaine',
            'heure_debut', 'heure_fin', 'duree_creneau', 'actif'
        ]

    def get_medecin_nom(self, obj):
        return f'Dr. {obj.medecin.get_full_name() or obj.medecin.username}'
