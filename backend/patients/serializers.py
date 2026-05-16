from rest_framework import serializers
from .models import Patient, Traitement

class PatientSerializer(serializers.ModelSerializer):
    nom_complet = serializers.SerializerMethodField()
    age = serializers.IntegerField(read_only=True)

    class Meta:
        model = Patient
        fields = ['id', 'first_name', 'last_name', 'nom_complet', 'email', 'phone', 
                  'date_of_birth', 'age', 'address', 'social_security_number', 'created_at']

    def get_nom_complet(self, obj):
        return f"{obj.first_name} {obj.last_name}"


class PatientProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    date_joined = serializers.DateTimeField(source='user.date_joined', read_only=True)
    first_name = serializers.SerializerMethodField()
    last_name = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    nom_complet = serializers.SerializerMethodField()
    age = serializers.IntegerField(read_only=True)

    class Meta:
        model = Patient
        fields = [
            'id',
            'user_id',
            'username',
            'first_name',
            'last_name',
            'nom_complet',
            'email',
            'phone',
            'date_of_birth',
            'age',
            'address',
            'social_security_number',
            'created_at',
            'date_joined',
        ]

    def get_first_name(self, obj):
        return obj.first_name or obj.user.first_name or obj.user.username

    def get_last_name(self, obj):
        return obj.last_name or obj.user.last_name or ''

    def get_email(self, obj):
        return obj.email or obj.user.email or ''

    def get_nom_complet(self, obj):
        return f"{self.get_first_name(obj)} {self.get_last_name(obj)}".strip()


class TraitementSerializer(serializers.ModelSerializer):
    medicament_nom = serializers.CharField(source='nom_medicament', read_only=True)
    rappel = serializers.TimeField(format='%H:%M', required=False, allow_null=True)

    class Meta:
        model = Traitement
        fields = [
            'id',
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
