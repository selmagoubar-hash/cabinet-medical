from django.contrib import admin
from .models import Patient, Traitement

@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ('id', 'first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('first_name', 'last_name', 'email', 'phone')
    readonly_fields = ('created_at',)
    
    fieldsets = (
        ('Informations personnelles', {
            'fields': ('first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'address')
        }),
        ('Informations médicales', {
            'fields': ('social_security_number',)
        }),
        ('Compte utilisateur', {
            'fields': ('user',)
        }),
        ('Dates', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )


@admin.register(Traitement)
class TraitementAdmin(admin.ModelAdmin):
    list_display = ('patient', 'nom_medicament', 'posologie', 'duree', 'rappel', 'actif', 'created_at')
    list_filter = ('actif', 'created_at')
    search_fields = ('patient__first_name', 'patient__last_name', 'nom_medicament')
