import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { Badge } from '../../../shared/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../shared/components/ui/Tabs';
import { Alert, AlertDescription } from '../../../shared/components/ui/Alert';
import { Input } from '../../../shared/components/ui/Input';
import { Label } from '../../../shared/components/ui/Label';
import { Textarea } from '../../../shared/components/ui/Textarea';
import { 
  Loader2, 
  FileText, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Trash2,
  Clock,
  User,
  Building,
  Package,
  FileImage,
  BarChart3
} from 'lucide-react';
import { workshopApi } from '../../../services/api/workshop';
import { WorkOrder, Task, PrintProcess, TaskFile, TaskReport } from '../../../shared/types/workshop.types';

const WorkOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [processes, setProcesses] = useState<PrintProcess[]>([]);
  const [files, setFiles] = useState<TaskFile[]>([]);
  const [reports, setReports] = useState<TaskReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchWorkOrderDetails();
    }
  }, [id]);

  const fetchWorkOrderDetails = async () => {
    try {
      setLoading(true);
      const [workOrderResponse, tasksResponse, processesResponse, filesResponse, reportsResponse] = await Promise.all([
        workshopApi.getWorkOrder(id!),
        workshopApi.getTasksByWorkOrder(id!).catch(() => ({ data: [] })),
        workshopApi.getPrintProcesses(id!).catch(() => ({ data: [] })),
        workshopApi.getTaskFiles(id!).catch(() => ({ data: [] })),
        workshopApi.getTaskReports(id!).catch(() => ({ data: [] }))
      ]);
      
      setWorkOrder(workOrderResponse.data);
      setTasks(tasksResponse.data);
      setProcesses(processesResponse.data);
      setFiles(filesResponse.data);
      setReports(reportsResponse.data);
    } catch (err) {
      setError('خطا در بارگذاری جزئیات سفارش کارگاه');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartProcess = async (processId: string) => {
    try {
      setActionLoading(`start-${processId}`);
      await workshopApi.startProcess(processId);
      await fetchWorkOrderDetails();
    } catch (err) {
      setError('خطا در شروع فرآیند');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteProcess = async (processId: string) => {
    try {
      setActionLoading(`complete-${processId}`);
      await workshopApi.completeProcess(processId);
      await fetchWorkOrderDetails();
    } catch (err) {
      setError('خطا در تکمیل فرآیند');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUploadFile = async (taskId: string, file: File, fileType: string) => {
    try {
      setActionLoading(`upload-${taskId}`);
      await workshopApi.uploadTaskFile(taskId, file, fileType);
      await fetchWorkOrderDetails();
    } catch (err) {
      setError('خطا در آپلود فایل');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateReport = async (taskId: string, reportData: any) => {
    try {
      setActionLoading(`report-${taskId}`);
      await workshopApi.createTaskReport(taskId, reportData);
      await fetchWorkOrderDetails();
    } catch (err) {
      setError('خطا در ایجاد گزارش');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: 'standard' | 'dot'; label: string; color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' }> = {
      pending: { variant: 'standard', label: 'در انتظار', color: 'warning' },
      in_progress: { variant: 'standard', label: 'در حال انجام', color: 'info' },
      completed: { variant: 'standard', label: 'تکمیل شده', color: 'success' },
      cancelled: { variant: 'standard', label: 'لغو شده', color: 'error' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge variant={config.variant} color={config.color}>{config.label}</Badge>;
  };

  const getProcessStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: 'standard' | 'dot'; label: string; color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' }> = {
      pending: { variant: 'standard', label: 'در انتظار', color: 'warning' },
      started: { variant: 'standard', label: 'شروع شده', color: 'info' },
      completed: { variant: 'standard', label: 'تکمیل شده', color: 'success' },
      failed: { variant: 'standard', label: 'ناموفق', color: 'error' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge variant={config.variant} color={config.color}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!workOrder) {
    return (
      <Alert>
        <AlertDescription>سفارش کارگاه یافت نشد</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">سفارش کارگاه #{workOrder.order_number}</h1>
          <p className="text-muted-foreground">
            ایجاد شده در {new Date(workOrder.created_at).toLocaleDateString('fa-IR')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(workOrder.status)}
          <Button
            variant="outlined"
            onClick={() => navigate('/workshop')}
          >
            بازگشت
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="processes">فرآیندها</TabsTrigger>
          <TabsTrigger value="files">فایل‌ها</TabsTrigger>
          <TabsTrigger value="reports">گزارش‌ها</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>اطلاعات سفارش کارگاه</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">شماره سفارش:</span>
                  <span className="font-medium">{workOrder.order_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">وضعیت:</span>
                  {getStatusBadge(workOrder.status)}
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">مشتری:</span>
                  <span className="font-medium">{workOrder.customer?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">بخش:</span>
                  <span className="font-medium">{workOrder.section}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تخصیص یافته به:</span>
                  <span className="font-medium">
                    {workOrder.assigned_to?.first_name} {workOrder.assigned_to?.last_name}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>آمار کارها</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">کل کارها:</span>
                  <span className="font-medium">{tasks.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تکمیل شده:</span>
                  <span className="font-medium text-green-600">
                    {tasks.filter(t => t.status === 'completed').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">در حال انجام:</span>
                  <span className="font-medium text-blue-600">
                    {tasks.filter(t => t.status === 'in_progress').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">در انتظار:</span>
                  <span className="font-medium text-gray-600">
                    {tasks.filter(t => t.status === 'pending').length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {workOrder.notes && (
            <Card>
              <CardHeader>
                <CardTitle>یادداشت‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{workOrder.notes}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="processes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>فرآیندهای چاپ</CardTitle>
            </CardHeader>
            <CardContent>
              {processes.length > 0 ? (
                <div className="space-y-4">
                  {processes.map((process) => (
                    <div key={process.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{process.name}</h4>
                        {getProcessStatusBadge(process.status)}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {process.description}
                      </p>
                      <div className="flex items-center gap-2">
                        {process.status === 'pending' && (
                          <Button
                            size="small"
                            onClick={() => handleStartProcess(process.id)}
                            disabled={actionLoading === `start-${process.id}`}
                          >
                            {actionLoading === `start-${process.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Clock className="h-4 w-4 mr-2" />
                            )}
                            شروع فرآیند
                          </Button>
                        )}
                        {process.status === 'started' && (
                          <Button
                            size="small"
                            onClick={() => handleCompleteProcess(process.id)}
                            disabled={actionLoading === `complete-${process.id}`}
                          >
                            {actionLoading === `complete-${process.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-2" />
                            )}
                            تکمیل فرآیند
                          </Button>
                        )}
                        {process.status === 'completed' && (
                          <Badge variant="standard" color="success">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            تکمیل شده
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  فرآیندی تعریف نشده است
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>فایل‌های کارگاه</CardTitle>
            </CardHeader>
            <CardContent>
              {files.length > 0 ? (
                <div className="space-y-4">
                  {files.map((file) => (
                    <div key={file.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileImage className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <h4 className="font-medium">{file.filename}</h4>
                            <p className="text-sm text-muted-foreground">
                              نوع: {file.file_type} | اندازه: {file.file_size} بایت
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="standard">{file.role}</Badge>
                          <Button variant="outlined" size="small">
                            دانلود
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileImage className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">فایلی آپلود نشده است</p>
                </div>
              )}
              
              {/* Upload Section */}
              <div className="mt-6 border-t pt-6">
                <h4 className="font-medium mb-4">آپلود فایل جدید</h4>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="file-type">نوع فایل</Label>
                    <select 
                      id="file-type"
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="input">ورودی</option>
                      <option value="output">خروجی</option>
                      <option value="preview">پیش‌نمایش</option>
                      <option value="qc_photo">عکس کنترل کیفیت</option>
                      <option value="document">مستند</option>
                      <option value="template">قالب</option>
                    </select>
                  </div>
                  <div>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.png,.ai,.psd,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        const fileType = (document.getElementById('file-type') as HTMLSelectElement)?.value;
                        if (file && fileType) {
                          handleUploadFile(tasks[0]?.id || '', file, fileType);
                        }
                      }}
                      className="hidden"
                      id="task-file-upload"
                    />
                    <Button
                      onClick={() => document.getElementById('task-file-upload')?.click()}
                      disabled={actionLoading?.startsWith('upload')}
                    >
                      {actionLoading?.startsWith('upload') ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Upload className="h-4 w-4 mr-2" />
                      )}
                      آپلود فایل
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>گزارش‌های کارگاه</CardTitle>
            </CardHeader>
            <CardContent>
              {reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div key={report.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{report.title}</h4>
                        <Badge variant="standard">{report.report_type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {report.description}
                      </p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">تاریخ:</span>
                          <span className="font-medium mr-2">
                            {new Date(report.created_at).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">گزارش‌دهنده:</span>
                          <span className="font-medium mr-2">
                            {report.reported_by?.first_name} {report.reported_by?.last_name}
                          </span>
                        </div>
                      </div>
                      {report.metrics && (
                        <div className="mt-3">
                          <h5 className="font-medium mb-2">متریک‌ها:</h5>
                          <pre className="bg-muted p-2 rounded text-xs">
                            {JSON.stringify(report.metrics, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">گزارشی ثبت نشده است</p>
                </div>
              )}
              
              {/* Create Report Section */}
              <div className="mt-6 border-t pt-6">
                <h4 className="font-medium mb-4">ایجاد گزارش جدید</h4>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="report-title">عنوان گزارش</Label>
                    <Input id="report-title" placeholder="عنوان گزارش" />
                  </div>
                  <div>
                    <Label htmlFor="report-description">توضیحات</Label>
                    <Textarea id="report-description" placeholder="توضیحات گزارش" />
                  </div>
                  <div>
                    <Label htmlFor="report-type">نوع گزارش</Label>
                    <select id="report-type" className="w-full p-2 border rounded-md">
                      <option value="quality">کنترل کیفیت</option>
                      <option value="production">تولید</option>
                      <option value="issue">مشکل</option>
                      <option value="completion">تکمیل</option>
                    </select>
                  </div>
                  <Button
                    onClick={() => {
                      const title = (document.getElementById('report-title') as HTMLInputElement)?.value;
                      const description = (document.getElementById('report-description') as HTMLTextAreaElement)?.value;
                      const reportType = (document.getElementById('report-type') as HTMLSelectElement)?.value;
                      
                      if (title && description && reportType) {
                        handleCreateReport(tasks[0]?.id || '', {
                          title,
                          description,
                          report_type: reportType,
                          metrics: {}
                        });
                      }
                    }}
                    disabled={actionLoading?.startsWith('report')}
                  >
                    {actionLoading?.startsWith('report') ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <FileText className="h-4 w-4 mr-2" />
                    )}
                    ایجاد گزارش
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WorkOrderDetail;
