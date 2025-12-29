import React, { useRef } from 'react';
import {
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface InvoiceData {
  invoiceNumber: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderDate: string;
  paymentDate: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string;
}

interface InvoiceGeneratorProps {
  data: InvoiceData;
  onDownload?: (pdfBlob: Blob) => void;
  onPrint?: () => void;
  onShare?: () => void;
}

export const InvoiceGenerator: React.FC<InvoiceGeneratorProps> = ({
  data,
  onDownload,
  onPrint,
  onShare,
}) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const generatePDF = async () => {
    if (!invoiceRef.current) return;

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const pdfBlob = pdf.output('blob');
      onDownload?.(pdfBlob);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const handlePrint = () => {
    if (invoiceRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>فاکتور #${data.invoiceNumber}</title>
              <style>
                body { font-family: 'Tahoma', sans-serif; direction: rtl; }
                .invoice { max-width: 800px; margin: 0 auto; padding: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .info { display: flex; justify-content: space-between; margin-bottom: 20px; }
                .items { margin: 20px 0; }
                .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                .total { font-weight: bold; font-size: 18px; }
                .footer { margin-top: 30px; text-align: center; }
              </style>
            </head>
            <body>
              ${invoiceRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
    onPrint?.();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `فاکتور #${data.invoiceNumber}`,
        text: `فاکتور سفارش #${data.orderId}`,
        url: window.location.href,
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('لینک فاکتور کپی شد');
    }
    onShare?.();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 3, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={generatePDF}
        >
          دانلود PDF
        </Button>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
        >
          چاپ
        </Button>
        <Button
          variant="outlined"
          startIcon={<ShareIcon />}
          onClick={handleShare}
        >
          اشتراک‌گذاری
        </Button>
      </Box>

      <Card ref={invoiceRef} sx={{ p: 3, backgroundColor: '#fff' }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            فاکتور فروش
          </Typography>
          <Typography variant="h6" color="primary">
            شماره فاکتور: {data.invoiceNumber}
          </Typography>
        </Box>

        {/* Invoice Info */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" gutterBottom>
              اطلاعات مشتری
            </Typography>
            <Typography variant="body2">
              نام: {data.customerName}
            </Typography>
            <Typography variant="body2">
              تلفن: {data.customerPhone}
            </Typography>
            <Typography variant="body2">
              ایمیل: {data.customerEmail}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" gutterBottom>
              اطلاعات سفارش
            </Typography>
            <Typography variant="body2">
              شماره سفارش: {data.orderId}
            </Typography>
            <Typography variant="body2">
              تاریخ سفارش: {data.orderDate}
            </Typography>
            <Typography variant="body2">
              تاریخ پرداخت: {data.paymentDate}
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        {/* Items */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            اقلام سفارش
          </Typography>
          <Box sx={{ border: '1px solid #ddd', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', p: 2, backgroundColor: '#f5f5f5', fontWeight: 'bold' }}>
              <Box sx={{ flex: 2 }}>نام کالا</Box>
              <Box sx={{ flex: 1, textAlign: 'center' }}>تعداد</Box>
              <Box sx={{ flex: 1, textAlign: 'center' }}>قیمت واحد</Box>
              <Box sx={{ flex: 1, textAlign: 'center' }}>مجموع</Box>
            </Box>
            {data.items.map((item, index) => (
              <Box key={index} sx={{ display: 'flex', p: 2, borderBottom: '1px solid #eee' }}>
                <Box sx={{ flex: 2 }}>{item.name}</Box>
                <Box sx={{ flex: 1, textAlign: 'center' }}>{item.quantity}</Box>
                <Box sx={{ flex: 1, textAlign: 'center' }}>
                  {item.unitPrice.toLocaleString()} تومان
                </Box>
                <Box sx={{ flex: 1, textAlign: 'center' }}>
                  {item.totalPrice.toLocaleString()} تومان
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Totals */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
          <Box sx={{ minWidth: 300 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>جمع کل:</Typography>
              <Typography>{data.subtotal.toLocaleString()} تومان</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>مالیات:</Typography>
              <Typography>{data.tax.toLocaleString()} تومان</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" className="total">
                مبلغ کل:
              </Typography>
              <Typography variant="h6" className="total">
                {data.total.toLocaleString()} تومان
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Payment Info */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Chip
            label={`روش پرداخت: ${data.paymentMethod}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`وضعیت: ${data.paymentStatus}`}
            color={data.paymentStatus === 'موفق' ? 'success' : 'warning'}
            variant="outlined"
          />
        </Box>

        {/* Notes */}
        {data.notes && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              یادداشت‌ها:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {data.notes}
            </Typography>
          </Box>
        )}

        {/* Footer */}
        <Box sx={{ textAlign: 'center', mt: 4, pt: 2, borderTop: '1px solid #eee' }}>
          <Typography variant="body2" color="text.secondary">
            با تشکر از انتخاب شما
          </Typography>
          <Typography variant="caption" color="text.secondary">
            این فاکتور به صورت خودکار تولید شده است
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};
