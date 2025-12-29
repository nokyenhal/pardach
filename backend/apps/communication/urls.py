"""
URLهای سیستم ارتباطات
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CommunicationViewSet, MessageViewSet, CommunicationTemplateViewSet,
    CommunicationNoteViewSet, CommunicationRatingViewSet
)

router = DefaultRouter()
router.register(r'communications', CommunicationViewSet, basename='communication')
router.register(r'messages', MessageViewSet, basename='message')
router.register(r'templates', CommunicationTemplateViewSet, basename='communication-template')
router.register(r'notes', CommunicationNoteViewSet, basename='communication-note')
router.register(r'ratings', CommunicationRatingViewSet, basename='communication-rating')

urlpatterns = [
    path('', include(router.urls)),
]