from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.db import models
from django.http import Http404
from django.urls import reverse_lazy
from django.views.generic import CreateView, DeleteView, DetailView, ListView, UpdateView
from rest_framework import generics, permissions as rest_permissions, viewsets

from .forms import PatientForm
from .models import Patient, Traitement
from .serializers import PatientProfileSerializer, PatientSerializer, TraitementSerializer


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [rest_permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Patient.objects.filter(user=user)
        if user.role in ['admin', 'medecin', 'secretaire']:
            return Patient.objects.all()
        return Patient.objects.none()


def get_connected_patient(user):
    if hasattr(user, 'patient_profile'):
        return user.patient_profile
    if hasattr(user, 'patient'):
        return user.patient
    return None


class PatientProfileAPIView(generics.RetrieveAPIView):
    serializer_class = PatientProfileSerializer
    permission_classes = [rest_permissions.IsAuthenticated]

    def get_object(self):
        patient = get_connected_patient(self.request.user)
        if patient is None:
            raise Http404('Profil patient introuvable')
        return patient


class TraitementListAPIView(generics.ListAPIView):
    serializer_class = TraitementSerializer
    permission_classes = [rest_permissions.IsAuthenticated]

    def get_queryset(self):
        patient = get_connected_patient(self.request.user)
        if patient is None:
            return Traitement.objects.none()
        return Traitement.objects.filter(patient=patient, actif=True).order_by('-created_at')


class PatientListView(LoginRequiredMixin, ListView):
    model = Patient
    template_name = 'patients/patient_list.html'
    context_object_name = 'patients'
    paginate_by = 20

    def get_queryset(self):
        queryset = Patient.objects.all().order_by('-created_at')
        search = self.request.GET.get('search')
        if search:
            queryset = queryset.filter(
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search) |
                models.Q(email__icontains=search)
            )
        return queryset


class PatientCreateView(LoginRequiredMixin, UserPassesTestMixin, CreateView):
    model = Patient
    form_class = PatientForm
    template_name = 'patients/patient_form.html'
    success_url = reverse_lazy('patients:list')

    def test_func(self):
        return self.request.user.role in ['admin', 'secretaire', 'medecin']

    def form_valid(self, form):
        messages.success(self.request, 'Patient créé avec succès!')
        return super().form_valid(form)


class PatientUpdateView(LoginRequiredMixin, UserPassesTestMixin, UpdateView):
    model = Patient
    form_class = PatientForm
    template_name = 'patients/patient_form.html'
    success_url = reverse_lazy('patients:list')

    def test_func(self):
        return self.request.user.role in ['admin', 'secretaire', 'medecin']


class PatientDeleteView(LoginRequiredMixin, UserPassesTestMixin, DeleteView):
    model = Patient
    template_name = 'patients/patient_confirm_delete.html'
    success_url = reverse_lazy('patients:list')

    def test_func(self):
        return self.request.user.role == 'admin'


class PatientDetailView(LoginRequiredMixin, DetailView):
    model = Patient
    template_name = 'patients/patient_detail.html'
    context_object_name = 'patient'
