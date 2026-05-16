from rest_framework import serializers

from consultations.models import Consultation


class ConsultationSerializer(serializers.ModelSerializer):
    patient_nom = serializers.SerializerMethodField()
    medecin_nom = serializers.SerializerMethodField()
    motif = serializers.CharField(source='rendezvous.motif', read_only=True)

    class Meta:
        model = Consultation
        fields = [
            'id',
            'rendezvous',
            'patient',
            'patient_nom',
            'medecin',
            'medecin_nom',
            'motif',
            'diagnostic',
            'notes',
            'tension_arterielle',
            'poids',
            'temperature',
            'date',
            'updated_at',
        ]

    def get_patient_nom(self, obj):
        return str(obj.patient)

    def get_medecin_nom(self, obj):
        return f'Dr. {obj.medecin.get_full_name() or obj.medecin.username}'
