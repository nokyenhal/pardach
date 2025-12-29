"""
Utility functions for Persian calendar and RTL support
"""

# import jdatetime  # Temporarily disabled
from django.utils import timezone
from django.utils.translation import get_language
from django.conf import settings


def get_persian_date(date=None, format_str=None):
    """
    Convert Gregorian date to Persian date
    
    Args:
        date: datetime object (default: now)
        format_str: format string for Persian date
    
    Returns:
        str: Formatted Persian date
    """
    # Temporarily disabled - jdatetime not available
    if date is None:
        date = timezone.now()
    
    # Return Gregorian date for now
    return date.strftime('%Y/%m/%d')


def get_persian_datetime(datetime=None, format_str=None):
    """
    Convert Gregorian datetime to Persian datetime
    
    Args:
        datetime: datetime object (default: now)
        format_str: format string for Persian datetime
    
    Returns:
        str: Formatted Persian datetime
    """
    # Temporarily disabled - jdatetime not available
    if datetime is None:
        datetime = timezone.now()
    
    # Return Gregorian datetime for now
    return datetime.strftime('%Y/%m/%d %H:%M:%S')


def is_rtl_language(language_code=None):
    """
    Check if the language is RTL
    
    Args:
        language_code: language code (default: current language)
    
    Returns:
        bool: True if RTL, False otherwise
    """
    if language_code is None:
        language_code = get_language()
    
    rtl_languages = getattr(settings, 'RTL_LANGUAGES', ['fa', 'ar', 'he', 'ur'])
    return language_code in rtl_languages


def get_text_direction(language_code=None):
    """
    Get text direction for the language
    
    Args:
        language_code: language code (default: current language)
    
    Returns:
        str: 'rtl' or 'ltr'
    """
    return 'rtl' if is_rtl_language(language_code) else 'ltr'


def get_font_family(language_code=None):
    """
    Get appropriate font family for the language
    
    Args:
        language_code: language code (default: current language)
    
    Returns:
        str: Font family string
    """
    if language_code is None:
        language_code = get_language()
    
    if is_rtl_language(language_code):
        return getattr(settings, 'DEFAULT_FONT_FAMILY', 'Tahoma, Arial, sans-serif')
    else:
        return 'Arial, sans-serif'


def format_persian_number(number):
    """
    Format number with Persian digits
    
    Args:
        number: number to format
    
    Returns:
        str: Formatted number with Persian digits
    """
    persian_digits = '۰۱۲۳۴۵۶۷۸۹'
    english_digits = '0123456789'
    
    number_str = str(number)
    for i, digit in enumerate(english_digits):
        number_str = number_str.replace(digit, persian_digits[i])
    
    return number_str


def format_persian_currency(amount, currency='ریال'):
    """
    Format amount as Persian currency
    
    Args:
        amount: amount to format
        currency: currency symbol (default: ریال)
    
    Returns:
        str: Formatted currency string
    """
    # Format with thousand separators
    formatted_amount = f"{amount:,}"
    
    # Convert to Persian digits
    persian_amount = format_persian_number(formatted_amount)
    
    return f"{persian_amount} {currency}"


def get_persian_month_name(month_number):
    """
    Get Persian month name by number
    
    Args:
        month_number: month number (1-12)
    
    Returns:
        str: Persian month name
    """
    persian_months = [
        'فروردین', 'اردیبهشت', 'خرداد', 'تیر',
        'مرداد', 'شهریور', 'مهر', 'آبان',
        'آذر', 'دی', 'بهمن', 'اسفند'
    ]
    
    if 1 <= month_number <= 12:
        return persian_months[month_number - 1]
    return ''


def get_persian_day_name(day_number):
    """
    Get Persian day name by number
    
    Args:
        day_number: day number (0-6, where 0 is Saturday)
    
    Returns:
        str: Persian day name
    """
    persian_days = [
        'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه',
        'چهارشنبه', 'پنج‌شنبه', 'جمعه'
    ]
    
    if 0 <= day_number <= 6:
        return persian_days[day_number]
    return ''


def get_persian_weekday_names():
    """
    Get list of Persian weekday names
    
    Returns:
        list: List of Persian weekday names
    """
    return [
        'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه',
        'چهارشنبه', 'پنج‌شنبه', 'جمعه'
    ]


def get_persian_month_names():
    """
    Get list of Persian month names
    
    Returns:
        list: List of Persian month names
    """
    return [
        'فروردین', 'اردیبهشت', 'خرداد', 'تیر',
        'مرداد', 'شهریور', 'مهر', 'آبان',
        'آذر', 'دی', 'بهمن', 'اسفند'
    ]


def convert_gregorian_to_persian(year, month, day):
    """
    Convert Gregorian date to Persian date
    
    Args:
        year: Gregorian year
        month: Gregorian month
        day: Gregorian day
    
    Returns:
        tuple: (persian_year, persian_month, persian_day)
    """
    # Temporarily disabled - jdatetime not available
    # Return Gregorian date for now
    return year, month, day


def convert_persian_to_gregorian(year, month, day):
    """
    Convert Persian date to Gregorian date
    
    Args:
        year: Persian year
        month: Persian month
        day: Persian day
    
    Returns:
        tuple: (gregorian_year, gregorian_month, gregorian_day)
    """
    # Temporarily disabled - jdatetime not available
    # Return Persian date as Gregorian for now
    return year, month, day
