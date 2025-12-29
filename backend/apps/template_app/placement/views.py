from rest_framework import viewsets, permissions
from .models import UserTemplate, UserPiece, UserSection, UserDesignInput
from .serializers import UserTemplateSerializer, UserPieceSerializer, UserSectionSerializer, UserDesignInputSerializer


class IsOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # دسترسی فقط صاحب
        if isinstance(obj, UserTemplate):
            return obj.user_id == request.user.id or (request.user and request.user.is_staff)
        if hasattr(obj, "user_template"):
            return obj.user_template.user_id == request.user.id or (request.user and request.user.is_staff)
        if hasattr(obj, "user_piece"):
            return obj.user_piece.user_template.user_id == request.user.id or (request.user and request.user.is_staff)
        if hasattr(obj, "user_section"):
            return obj.user_section.user_piece.user_template.user_id == request.user.id or (request.user and request.user.is_staff)
        return False


class UserTemplateViewSet(viewsets.ModelViewSet):
    serializer_class = UserTemplateSerializer

    def get_queryset(self):
        u = self.request.user
        qs = UserTemplate.objects.all()
        if not (u and u.is_staff):
            qs = qs.filter(user=u)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserPieceViewSet(viewsets.ModelViewSet):
    serializer_class = UserPieceSerializer
    permission_classes = [IsOwner]
    
    def get_queryset(self):
        return UserPiece.objects.filter(user_template_id=self.kwargs["user_template_pk"])


class UserSectionViewSet(viewsets.ModelViewSet):
    serializer_class = UserSectionSerializer
    permission_classes = [IsOwner]
    
    def get_queryset(self):
        return UserSection.objects.filter(user_piece_id=self.kwargs["piece_pk"])


class UserDesignInputViewSet(viewsets.ModelViewSet):
    serializer_class = UserDesignInputSerializer
    permission_classes = [IsOwner]
    
    def get_queryset(self):
        return UserDesignInput.objects.filter(user_section_id=self.kwargs["section_pk"])
