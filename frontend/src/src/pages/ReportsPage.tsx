import React, { useState, useEffect } from 'react';
import { Card, CardContent, Button, Select, MenuItem, FormControl, InputLabel, Chip, Typography } from '@mui/material';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { reportingApi } from '../services/api/reporting';
import { Report, ReportStats, ReportFilters } from '../shared/types/reporting.types';
import { toast } from 'react-hot-toast';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<ReportFilters>({
    type: '',
    status: '',
    date_from: '',
    date_to: ''
  });

  useEffect(() => {
    loadReports();
    loadStats();
  }, [filters]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await reportingApi.getReports(filters);
      setReports(response.data.results);
    } catch (error: any) {
      console.error('خطا در بارگذاری گزارش‌ها:', error);
      toast.error(error.message || 'خطا در بارگذاری گزارش‌ها');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await reportingApi.getStats();
      setStats(response.data);
    } catch (error: any) {
      console.error('خطا در بارگذاری آمار:', error);
      toast.error(error.message || 'خطا در بارگذاری آمار');
    }
  };

  const generateReport = async (type: string, format: string) => {
    try {
      setLoading(true);
      await reportingApi.generateReport({ 
        type, 
        format, 
        name: `گزارش ${type} - ${new Date().toLocaleDateString('fa-IR')}`,
        parameters: {},
        filters: filters
      });
      toast.success('گزارش با موفقیت تولید شد');
      loadReports();
    } catch (error: any) {
      console.error('خطا در تولید گزارش:', error);
      toast.error(error.message || 'خطا در تولید گزارش');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (reportId: string) => {
    try {
      const response = await reportingApi.downloadReport(reportId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('گزارش با موفقیت دانلود شد');
    } catch (error: any) {
      console.error('خطا در دانلود گزارش:', error);
      toast.error(error.message || 'خطا در دانلود گزارش');
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'processing':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'تکمیل شده';
      case 'processing':
        return 'در حال پردازش';
      case 'failed':
        return 'ناموفق';
      case 'pending':
        return 'در انتظار';
      default:
        return status;
    }
  };

  return (
    <div className="reports-page p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">گزارش‌ها</h1>
        <p className="text-gray-600">مدیریت و تولید گزارش‌های سیستم</p>
      </div>

      {/* آمار کلی */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">کل گزارش‌ها</p>
                  <p className="text-2xl font-bold">{stats.total_reports}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">تکمیل شده</p>
                  <p className="text-2xl font-bold text-green-600">{stats.completed_reports}</p>
                </div>
                <FileText className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">در انتظار</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending_reports}</p>
                </div>
                <FileText className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">در حال پردازش</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.processing_reports}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">ناموفق</p>
                  <p className="text-2xl font-bold text-red-600">{stats.failed_reports}</p>
                </div>
                <FileText className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* فیلترها و تولید گزارش */}
      <Card className="mb-6">
        <div className="p-4">
          <Typography variant="h6" className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            فیلترها و تولید گزارش
          </Typography>
        </div>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <FormControl fullWidth>
              <InputLabel id="report-type-label">نوع گزارش</InputLabel>
              <Select labelId="report-type-label" value={filters.type} label="نوع گزارش" onChange={(e) => setFilters({...filters, type: e.target.value as string})}>
                <MenuItem value="financial">گزارش مالی</MenuItem>
                <MenuItem value="orders">گزارش سفارشات</MenuItem>
                <MenuItem value="users">گزارش کاربران</MenuItem>
                <MenuItem value="designs">گزارش طراحی‌ها</MenuItem>
            </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel id="report-status-label">وضعیت</InputLabel>
              <Select labelId="report-status-label" value={filters.status} label="وضعیت" onChange={(e) => setFilters({...filters, status: e.target.value as string})}>
                <MenuItem value="pending">در انتظار</MenuItem>
                <MenuItem value="processing">در حال پردازش</MenuItem>
                <MenuItem value="completed">تکمیل شده</MenuItem>
                <MenuItem value="failed">ناموفق</MenuItem>
            </Select>
            </FormControl>
            
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters({...filters, date_from: e.target.value})}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="از تاریخ"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters({...filters, date_to: e.target.value})}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="تا تاریخ"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={() => generateReport('financial', 'pdf')}>
              <FileText className="w-4 h-4 mr-2" />
              تولید گزارش مالی PDF
            </Button>
            <Button onClick={() => generateReport('orders', 'excel')}>
              <FileText className="w-4 h-4 mr-2" />
              تولید گزارش سفارشات Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* لیست گزارش‌ها */}
      <Card>
        <div className="p-4">
          <Typography variant="h6">گزارش‌های موجود</Typography>
        </div>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <FileText className="w-8 h-8 text-gray-500" />
                  <div>
                    <h3 className="font-medium">{report.name}</h3>
                    <p className="text-sm text-gray-600">
                      {report.type} • {report.format} • {new Date(report.created_at).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Chip label={getStatusText(report.status)} variant="outlined" />
                  
                  {report.status === 'completed' && (
                    <Button
                      size="small"
                      onClick={() => downloadReport(report.id)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      دانلود
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
