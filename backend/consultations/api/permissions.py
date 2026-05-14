from rest_framework import permissions


class IsDoctorOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff or getattr(user, 'role', None) in {'admin', 'medecin'}:
            return True
        return request.method in permissions.SAFE_METHODS

    def has_object_permission(self, request, view, obj):
        user = request.user
        role = getattr(user, 'role', None)
        if user.is_staff or role == 'admin':
            return True
        if role == 'medecin':
            return obj.medecin_id == user.id
        if role == 'patient':
            return request.method in permissions.SAFE_METHODS and getattr(obj.patient, 'user_id', None) == user.id
        if role == 'secretaire':
            return request.method in permissions.SAFE_METHODS
        return False
