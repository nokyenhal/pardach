"""
Context processors for Persian calendar and RTL support
"""

from django.utils.translation import get_language
from django.conf import settings
from .utils import (
    get_text_direction, 
    get_font_family, 
    is_rtl_language,
    get_persian_date,
    get_persian_datetime
)


def persian_context(request):
    """
    Add Persian calendar and RTL context to all templates
    """
    language_code = get_language()
    
    return {
        'LANGUAGE_CODE': language_code,
        'TEXT_DIRECTION': get_text_direction(language_code),
        'FONT_FAMILY': get_font_family(language_code),
        'IS_RTL': is_rtl_language(language_code),
        'USE_PERSIAN_CALENDAR': getattr(settings, 'USE_PERSIAN_CALENDAR', False),
        'PERSIAN_CALENDAR_FORMATS': getattr(settings, 'PERSIAN_CALENDAR_FORMATS', {}),
        'RTL_LANGUAGES': getattr(settings, 'RTL_LANGUAGES', ['fa', 'ar', 'he', 'ur']),
    }


def current_date_context(request):
    """
    Add current date in Persian format to all templates
    """
    from django.utils import timezone
    
    current_date = timezone.now()
    
    return {
        'CURRENT_DATE': current_date,
        'CURRENT_PERSIAN_DATE': get_persian_date(current_date),
        'CURRENT_PERSIAN_DATETIME': get_persian_datetime(current_date),
    }
