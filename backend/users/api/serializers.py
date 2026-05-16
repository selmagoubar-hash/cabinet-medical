from rest_framework import serializers
from django.contrib.auth import authenticate
from users.models import CustomUser
from appointments.models import Disponibilite


class DisponibiliteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disponibilite
        fields = ['jour_semaine', 'heure_debut', 'heure_fin']


class DoctorSerializer(serializers.ModelSerializer):
    nom_complet = serializers.SerializerMethodField()
    disponibilites = DisponibiliteSerializer(many=True, read_only=True)
    
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'nom_complet', 
                  'role', 'specialty', 'phone', 'address', 'photo', 'disponibilites']
    
    def get_nom_complet(self, obj):
        return f"Dr. {obj.first_name} {obj.last_name}"



class UserSerializer(serializers.ModelSerializer):
    nom_complet = serializers.SerializerMethodField()
    
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'nom_complet', 
                  'role', 'phone', 'address', 'date_joined', 'last_login']
    
    def get_nom_complet(self, obj):
        return f"{obj.first_name} {obj.last_name}"


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'role', 'phone', 'address']

    def create(self, validated_data):
        role = validated_data.get('role', 'patient')
        user = CustomUser.objects.create_user(**validated_data)
        
        if role == 'patient':
            from patients.models import Patient
            Patient.objects.get_or_create(user=user)
            
        return user


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password2', 'phone', 'address', 'role']
    
    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError("Les mots de passe ne correspondent pas")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password2')
        role = validated_data.get('role', 'patient')
        validated_data['role'] = role
        
        user = CustomUser.objects.create_user(**validated_data)
        
        if role == 'patient':
            from patients.models import Patient
            Patient.objects.get_or_create(user=user)
            
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField()
    
    def validate(self, data):
        username = data.get('username') or data.get('email')
        password = data.get('password')
        if not username:
            raise serializers.ValidationError("Email ou nom d'utilisateur requis")

        if '@' in username:
            user_obj = CustomUser.objects.filter(email__iexact=username).first()
            username = user_obj.username if user_obj else username

        user = authenticate(username=username, password=password)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Identifiants incorrects")
