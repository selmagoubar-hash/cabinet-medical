from rest_framework import serializers

from consultations.models import LigneOrdonnance, Ordonnance


class LigneOrdonnanceSerializer(serializers.ModelSerializer):
    medicament_nom = serializers.CharField(source='medicament.nom', read_only=True)

    class Meta:
        model = LigneOrdonnance
        fields = [
            'id',
            'medicament',
            'medicament_nom',
            'posologie',
            'duree',
            'quantite',
        ]


class OrdonnanceSerializer(serializers.ModelSerializer):
    patient_id = serializers.IntegerField(source='consultation.patient.id', read_only=True)
    patient_nom = serializers.SerializerMethodField()
    medecin_nom = serializers.SerializerMethodField()
    consultation_date = serializers.DateTimeField(source='consultation.date', read_only=True)
    lignes = LigneOrdonnanceSerializer(many=True, read_only=True)

    class Meta:
        model = Ordonnance
        fields = [
            'id',
            'consultation',
            'consultation_date',
            'patient_id',
            'patient_nom',
            'medecin_nom',
            'date',
            'recommandations',
            'duree_traitement',
            'lignes',
        ]

    def get_patient_nom(self, obj):
        return str(obj.consultation.patient)

    def get_medecin_nom(self, obj):
        medecin = obj.consultation.medecin
        return f'Dr. {medecin.get_full_name() or medecin.username}'
