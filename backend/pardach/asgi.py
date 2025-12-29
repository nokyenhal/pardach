"""
ASGI config for pardach project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/asgi/
"""

import os
import django
from django.core.asgi import get_asgi_application
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "pardach.settings")

# Initialize Django
django.setup()

# Get ASGI application
django_asgi_app = get_asgi_application()

# Import Socket.IO after Django is set up
from apps.communication.socketio_server import sio

# Create ASGI application with Socket.IO
application = sio.ASGIApp(django_asgi_app)
