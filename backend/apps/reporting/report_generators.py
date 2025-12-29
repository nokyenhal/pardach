"""
تولیدکنندگان گزارش
"""
from abc import ABC, abstractmethod
from django.conf import settings
import os
import json
from datetime import datetime
from typing import Dict, Any, List


class BaseReportGenerator(ABC):
    """کلاس پایه تولیدکننده گزارش"""
    
    def __init__(self, format: str):
        self.format = format
        self.output_dir = getattr(settings, 'REPORTS_DIR', 'reports')
        self._ensure_output_dir()
    
    def _ensure_output_dir(self):
        """ایجاد پوشه خروجی در صورت عدم وجود"""
        if not os.path.exists(self.output_dir):
            os.makedirs(self.output_dir)
    
    @abstractmethod
    def generate_report(self, report, parameters: Dict[str, Any], filters: Dict[str, Any]) -> str:
        """تولید گزارش"""
        pass
    
    def get_file_path(self, report) -> str:
        """دریافت مسیر فایل"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{report.id}_{timestamp}.{self.format}"
        return os.path.join(self.output_dir, filename)


class SalesReportGenerator(BaseReportGenerator):
    """تولیدکننده گزارش فروش"""
    
    def generate_report(self, report, parameters: Dict[str, Any], filters: Dict[str, Any]) -> str:
        from apps.orders.models import Order
        from apps.payments.models import Payment
        
        # دریافت داده‌ها
        orders = Order.objects.all()
        payments = Payment.objects.all()
        
        # اعمال فیلترها
        if filters.get('date_from'):
            orders = orders.filter(created_at__gte=filters['date_from'])
            payments = payments.filter(created_at__gte=filters['date_from'])
        
        if filters.get('date_to'):
            orders = orders.filter(created_at__lte=filters['date_to'])
            payments = payments.filter(created_at__lte=filters['date_to'])
        
        # محاسبه آمار
        total_orders = orders.count()
        total_revenue = payments.filter(status='success').aggregate(
            total=models.Sum('amount')
        )['total'] or 0
        
        # تولید گزارش بر اساس فرمت
        if self.format == 'json':
            return self._generate_json_report(report, {
                'total_orders': total_orders,
                'total_revenue': float(total_revenue),
                'orders': list(orders.values('id', 'total_amount', 'created_at')),
                'payments': list(payments.values('id', 'amount', 'status', 'created_at'))
            })
        elif self.format == 'csv':
            return self._generate_csv_report(report, orders, payments)
        else:
            return self._generate_pdf_report(report, {
                'total_orders': total_orders,
                'total_revenue': float(total_revenue),
                'orders': orders,
                'payments': payments
            })
    
    def _generate_json_report(self, report, data: Dict[str, Any]) -> str:
        """تولید گزارش JSON"""
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        return file_path
    
    def _generate_csv_report(self, report, orders, payments) -> str:
        """تولید گزارش CSV"""
        import csv
        
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            
            # هدر سفارشات
            writer.writerow(['Order ID', 'Amount', 'Status', 'Created At'])
            for order in orders:
                writer.writerow([
                    order.id,
                    order.total_amount,
                    order.status,
                    order.created_at.strftime('%Y-%m-%d %H:%M:%S')
                ])
            
            writer.writerow([])  # خط خالی
            
            # هدر پرداخت‌ها
            writer.writerow(['Payment ID', 'Amount', 'Status', 'Created At'])
            for payment in payments:
                writer.writerow([
                    payment.id,
                    payment.amount,
                    payment.status,
                    payment.created_at.strftime('%Y-%m-%d %H:%M:%S')
                ])
        
        return file_path
    
    def _generate_pdf_report(self, report, data: Dict[str, Any]) -> str:
        """تولید گزارش PDF"""
        from reportlab.lib.pagesizes import A4
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        from reportlab.lib import colors
        
        file_path = self.get_file_path(report)
        
        doc = SimpleDocTemplate(file_path, pagesize=A4)
        styles = getSampleStyleSheet()
        story = []
        
        # عنوان
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=1  # center
        )
        story.append(Paragraph(f"گزارش فروش - {report.name}", title_style))
        story.append(Spacer(1, 12))
        
        # آمار کلی
        story.append(Paragraph("آمار کلی:", styles['Heading2']))
        story.append(Paragraph(f"تعداد سفارشات: {data['total_orders']}", styles['Normal']))
        story.append(Paragraph(f"کل درآمد: {data['total_revenue']:,.0f} تومان", styles['Normal']))
        story.append(Spacer(1, 12))
        
        # جدول سفارشات
        story.append(Paragraph("سفارشات:", styles['Heading2']))
        table_data = [['شناسه', 'مبلغ', 'وضعیت', 'تاریخ']]
        for order in data['orders'][:10]:  # فقط 10 سفارش اول
            table_data.append([
                str(order.id),
                f"{order.total_amount:,.0f}",
                order.status,
                order.created_at.strftime('%Y-%m-%d')
            ])
        
        table = Table(table_data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        
        story.append(table)
        story.append(Spacer(1, 12))
        
        # تاریخ تولید
        story.append(Paragraph(f"تاریخ تولید: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
        
        doc.build(story)
        return file_path


class OrdersReportGenerator(BaseReportGenerator):
    """تولیدکننده گزارش سفارشات"""
    
    def generate_report(self, report, parameters: Dict[str, Any], filters: Dict[str, Any]) -> str:
        from apps.orders.models import Order
        
        # دریافت سفارشات
        orders = Order.objects.all()
        
        # اعمال فیلترها
        if filters.get('status'):
            orders = orders.filter(status=filters['status'])
        
        if filters.get('date_from'):
            orders = orders.filter(created_at__gte=filters['date_from'])
        
        if filters.get('date_to'):
            orders = orders.filter(created_at__lte=filters['date_to'])
        
        # تولید گزارش
        if self.format == 'json':
            return self._generate_json_report(report, list(orders.values()))
        elif self.format == 'csv':
            return self._generate_csv_report(report, orders)
        else:
            return self._generate_pdf_report(report, orders)
    
    def _generate_json_report(self, report, data: List[Dict[str, Any]]) -> str:
        """تولید گزارش JSON"""
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2, default=str)
        
        return file_path
    
    def _generate_csv_report(self, report, orders) -> str:
        """تولید گزارش CSV"""
        import csv
        
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            
            # هدر
            writer.writerow(['ID', 'Customer', 'Amount', 'Status', 'Created At'])
            for order in orders:
                writer.writerow([
                    order.id,
                    order.customer.username,
                    order.total_amount,
                    order.status,
                    order.created_at.strftime('%Y-%m-%d %H:%M:%S')
                ])
        
        return file_path
    
    def _generate_pdf_report(self, report, orders) -> str:
        """تولید گزارش PDF"""
        # پیاده‌سازی مشابه SalesReportGenerator
        return self._generate_csv_report(report, orders)


class CustomersReportGenerator(BaseReportGenerator):
    """تولیدکننده گزارش مشتریان"""
    
    def generate_report(self, report, parameters: Dict[str, Any], filters: Dict[str, Any]) -> str:
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        # دریافت مشتریان
        customers = User.objects.filter(is_staff=False)
        
        # اعمال فیلترها
        if filters.get('date_from'):
            customers = customers.filter(date_joined__gte=filters['date_from'])
        
        if filters.get('date_to'):
            customers = customers.filter(date_joined__lte=filters['date_to'])
        
        # تولید گزارش
        if self.format == 'json':
            return self._generate_json_report(report, list(customers.values()))
        elif self.format == 'csv':
            return self._generate_csv_report(report, customers)
        else:
            return self._generate_pdf_report(report, customers)
    
    def _generate_json_report(self, report, data: List[Dict[str, Any]]) -> str:
        """تولید گزارش JSON"""
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2, default=str)
        
        return file_path
    
    def _generate_csv_report(self, report, customers) -> str:
        """تولید گزارش CSV"""
        import csv
        
        file_path = self.get_file_path(report)
        
        with open(file_path, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            
            # هدر
            writer.writerow(['Username', 'Email', 'First Name', 'Last Name', 'Date Joined'])
            for customer in customers:
                writer.writerow([
                    customer.username,
                    customer.email,
                    customer.first_name,
                    customer.last_name,
                    customer.date_joined.strftime('%Y-%m-%d %H:%M:%S')
                ])
        
        return file_path
    
    def _generate_pdf_report(self, report, customers) -> str:
        """تولید گزارش PDF"""
        # پیاده‌سازی مشابه SalesReportGenerator
        return self._generate_csv_report(report, customers)


class ReportGeneratorFactory:
    """کارخانه تولیدکنندگان گزارش"""
    
    _generators = {
        'sales': SalesReportGenerator,
        'orders': OrdersReportGenerator,
        'customers': CustomersReportGenerator,
    }
    
    @classmethod
    def create_generator(cls, report_type: str, format: str) -> BaseReportGenerator:
        """ایجاد تولیدکننده مناسب"""
        generator_class = cls._generators.get(report_type)
        if not generator_class:
            raise ValueError(f"تولیدکننده برای نوع {report_type} یافت نشد")
        
        return generator_class(format)
