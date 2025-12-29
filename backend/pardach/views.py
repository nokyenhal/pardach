"""
Views for language switching and Persian calendar support
"""

from django.http import JsonResponse
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from .utils import get_persian_date, get_persian_datetime


@method_decorator(csrf_exempt, name='dispatch')
class PersianDateAPIView(View):
    """
    API view for Persian date conversion
    """

    def get(self, request):
        """
        Get current Persian date
        """
        from django.utils import timezone

        current_date = timezone.now()

        return JsonResponse({
            'persian_date': get_persian_date(current_date),
            'persian_datetime': get_persian_datetime(current_date),
            'gregorian_date': current_date.strftime('%Y-%m-%d'),
            'gregorian_datetime': current_date.strftime('%Y-%m-%d %H:%M:%S'),
        })

    def post(self, request):
        """
        Convert Gregorian date to Persian
        """
        import json
        from datetime import datetime

        try:
            data = json.loads(request.body)
            date_str = data.get('date')

            if not date_str:
                return JsonResponse({'error': 'Date is required'}, status=400)

            # Parse Gregorian date
            gregorian_date = datetime.strptime(date_str, '%Y-%m-%d')

            # Convert to Persian
            persian_date = get_persian_date(gregorian_date)
            persian_datetime = get_persian_datetime(gregorian_date)

            return JsonResponse({
                'gregorian_date': date_str,
                'persian_date': persian_date,
                'persian_datetime': persian_datetime,
            })

        except ValueError as e:
            return JsonResponse({'error': 'Invalid date format'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
