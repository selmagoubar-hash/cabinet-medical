from rest_framework import permissions


def _role(user):
    return getattr(user, 'role', None)


def _patient_profile(user):
    return getattr(user, 'patient_profile', None)


def _object_patient(obj):
    if hasattr(obj, 'patient'):
        return obj.patient
    if hasattr(obj, 'consultation'):
        return getattr(obj.consultation, 'patient', None)
    if hasattr(obj, 'facture'):
        return getattr(obj.facture, 'patient', None)
    return obj if obj.__class__.__name__ == 'Patient' else None


def _object_doctor(obj):
    if hasattr(obj, 'medecin'):
        return obj.medecin
    if hasattr(obj, 'consultation'):
        return getattr(obj.consultation, 'medecin', None)
    if hasattr(obj, 'rendezvous'):
        return getattr(obj.rendezvous, 'medecin', None)
    if obj.__class__.__name__ == 'Patient':
        return None
    return None


class IsOwnerOrStaff(permissions.BasePermission):
    """
    Shared RBAC guard for medical data.
    - admin/staff: full access
    - patient: own linked Patient records only
    - medecin: only objects linked to that doctor
    - secretaire: appointments and billing workflow, read-only elsewhere
    """

    appointment_models = {'RendezVous', 'Disponibilite'}
    billing_models = {'Facture', 'Paiement'}
    secretary_models = {'RendezVous', 'Disponibilite', 'Facture', 'Paiement', 'Patient'}

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff or _role(user) == 'admin':
            return True
        if _role(user) == 'secretaire':
            model = getattr(getattr(view, 'queryset', None), 'model', None)
            model_name = getattr(model, '__name__', '')
            return model_name in self.secretary_models or view.basename in {
                'rendez-vous', 'facture', 'disponibilites', 'patients'
            }
        return _role(user) in {'patient', 'medecin'}

    def has_object_permission(self, request, view, obj):
        user = request.user
        role = _role(user)
        if user.is_staff or role == 'admin':
            return True

        model_name = obj.__class__.__name__
        if role == 'secretaire':
            return model_name in self.secretary_models

        if role == 'patient':
            patient = _object_patient(obj)
            return patient is not None and patient == _patient_profile(user)

        if role == 'medecin':
            doctor = _object_doctor(obj)
            if doctor == user:
                return True
            if model_name == 'Patient':
                return (
                    obj.rendezvous.filter(medecin=user).exists()
                    or obj.consultations.filter(medecin=user).exists()
                )

        return False
