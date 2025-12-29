from django.core.files.base import ContentFile
from PIL import Image
import io
import os


def generate_svg_thumbnail(svg_file):
    """
    تولید thumbnail از فایل SVG
    """
    try:
        import cairosvg
        from PIL import Image
        
        if not svg_file:
            return None
            
        # خواندن محتوای SVG
        svg_content = svg_file.read()
        if isinstance(svg_content, bytes):
            svg_content = svg_content.decode('utf-8')
        
        # تبدیل SVG به PNG
        png_data = cairosvg.svg2png(bytestring=svg_content.encode('utf-8'), output_width=300)
        
        # باز کردن PNG و تبدیل به thumbnail
        img = Image.open(io.BytesIO(png_data))
        img.thumbnail((300, 300), Image.Resampling.LANCZOS)
        
        # ذخیره در ContentFile
        output = io.BytesIO()
        img.save(output, format='JPEG', quality=85)
        output.seek(0)
        
        return ContentFile(output.getvalue(), name='thumbnail.jpg')
        
    except ImportError:
        # اگر cairosvg نصب نیست، None برگردان
        return None
    except Exception as e:
        print(f"خطا در تولید thumbnail از SVG: {e}")
        return None


def generate_image_thumbnail(image_file):
    """
    تولید thumbnail از فایل تصویری
    """
    try:
        if not image_file:
            return None
            
        # باز کردن تصویر
        img = Image.open(image_file)
        
        # تبدیل به RGB اگر RGBA است
        if img.mode in ('RGBA', 'LA', 'P'):
            img = img.convert('RGB')
        
        # تولید thumbnail
        img.thumbnail((300, 300), Image.Resampling.LANCZOS)
        
        # ذخیره در ContentFile
        output = io.BytesIO()
        img.save(output, format='JPEG', quality=85)
        output.seek(0)
        
        return ContentFile(output.getvalue(), name='thumbnail.jpg')
        
    except Exception as e:
        print(f"خطا در تولید thumbnail از تصویر: {e}")
        return None


def process_laser_file(design_instance):
    """
    پردازش فایل لیزر از SVG یا فایل وکتوری
    """
    try:
        import ezdxf
        
        if not design_instance.svg_file and not design_instance.vector_file:
            return False
            
        # اگر فایل لیزر قبلاً وجود دارد، نیازی به تولید نیست
        if design_instance.laser_file:
            return True
            
        # در اینجا می‌توانید منطق تبدیل SVG به DXF را پیاده‌سازی کنید
        # برای سادگی، فعلاً فقط True برمی‌گردانیم
        return True
        
    except ImportError:
        # اگر ezdxf نصب نیست، False برگردان
        return False
    except Exception as e:
        print(f"خطا در پردازش فایل لیزر: {e}")
        return False
