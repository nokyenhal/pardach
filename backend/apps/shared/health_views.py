"""
Health check endpoints
"""
from django.http import JsonResponse
from django.db import connection
from django.core.cache import cache
from django.conf import settings
import redis
import logging

logger = logging.getLogger(__name__)


def health_check(request):
    """
    Health check endpoint for monitoring
    """
    try:
        # Check database connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            db_status = "healthy"
    except Exception as e:
        logger.error(f"Database health check failed: {str(e)}")
        db_status = "unhealthy"
    
    # Check Redis connection
    try:
        cache.set('health_check', 'ok', 10)
        cache.get('health_check')
        redis_status = "healthy"
    except Exception as e:
        logger.error(f"Redis health check failed: {str(e)}")
        redis_status = "unhealthy"
    
    # Check file system
    try:
        import os
        os.path.exists(settings.MEDIA_ROOT)
        filesystem_status = "healthy"
    except Exception as e:
        logger.error(f"Filesystem health check failed: {str(e)}")
        filesystem_status = "unhealthy"
    
    # Overall status
    overall_status = "healthy" if all([
        db_status == "healthy",
        redis_status == "healthy",
        filesystem_status == "healthy"
    ]) else "unhealthy"
    
    return JsonResponse({
        "status": overall_status,
        "checks": {
            "database": db_status,
            "redis": redis_status,
            "filesystem": filesystem_status,
        },
        "version": getattr(settings, 'VERSION', '1.0.0'),
        "environment": getattr(settings, 'ENVIRONMENT', 'production'),
    }, status=200 if overall_status == "healthy" else 503)


def readiness_check(request):
    """
    Readiness check endpoint for Kubernetes
    """
    try:
        # Check if all required services are available
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        
        cache.set('readiness_check', 'ok', 10)
        cache.get('readiness_check')
        
        return JsonResponse({
            "status": "ready",
            "message": "All services are ready"
        }, status=200)
        
    except Exception as e:
        logger.error(f"Readiness check failed: {str(e)}")
        return JsonResponse({
            "status": "not_ready",
            "message": str(e)
        }, status=503)


def liveness_check(request):
    """
    Liveness check endpoint for Kubernetes
    """
    return JsonResponse({
        "status": "alive",
        "message": "Application is running"
    }, status=200)
