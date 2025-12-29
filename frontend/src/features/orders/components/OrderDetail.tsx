import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { Badge } from '../../../shared/components/ui/Badge';
import { Chip } from '@mui/material';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../shared/components/ui/Tabs';
import { Alert, AlertDescription } from '../../../shared/components/ui/Alert';
import { Loader2, FileText, Upload, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';
import { ordersApi } from '../../../services/api/orders';
import { setDesignApi } from '../../../services/api/setdesign';
import { Order } from '../../../shared/types/orders.types';
import { SetDesign } from '../../../shared/types/setdesign.types';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [setDesign, setSetDesign] = useState<SetDesign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const [orderResponse, setDesignResponse] = await Promise.all([
        ordersApi.getOrder(id!),
        setDesignApi.getByOrder(id!).catch(() => null)
      ]);

      setOrder((orderResponse as any)?.data || orderResponse);
      if (setDesignResponse?.data?.results?.[0]) {
        setSetDesign(setDesignResponse.data.results[0]);
      }
    } catch (err) {
      setError('خطا در بارگذاری جزئیات سفارش');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDesigner = async () => {
    if (!order) return;

    try {
      setActionLoading('assign');
      // در اینجا باید لیست طراحان را نمایش دهیم
      const designerId = prompt('شناسه طراح را وارد کنید:');
      if (designerId) {
        await ordersApi.assignDesigner(order.id, designerId);
        await fetchOrderDetails();
      }
    } catch (err) {
      setError('خطا در تخصیص طراح');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateSetDesign = async () => {
    if (!order) return;

    try {
      setActionLoading('create-set');
      await ordersApi.createSetDesign(order.id, {
        template_id: (order as any).user_template?.id || order.template?.id || '',
        measurements: (order as any).measurements || {}
      });
      await fetchOrderDetails();
    } catch (err) {
      setError('خطا در ایجاد ست‌بندی');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCustomerApproval = async (status: 'approved' | 'rejected') => {
    if (!order) return;

    try {
      setActionLoading(status);
      const feedback = status === 'rejected' ? prompt('دلیل رد سفارش:') : undefined;
      await ordersApi.customerApproval(order.id, status, feedback);
      await fetchOrderDetails();
    } catch (err) {
      setError('خطا در تأیید سفارش');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUploadFinalFile = async (file: File) => {
    if (!order) return;

    try {
      setActionLoading('upload');
      await ordersApi.uploadFinalFile(order.id, file);
      await fetchOrderDetails();
    } catch (err) {
      setError('خطا در آپلود فایل نهایی');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'; label: string }> = {
      draft: { color: 'default', label: 'پیش‌نویس' },
      submitted: { color: 'info', label: 'ثبت شده' },
      designer_assigned: { color: 'primary', label: 'تخصیص یافته' },
      setdesign_in_progress: { color: 'warning', label: 'در حال طراحی' },
      ready_for_review: { color: 'info', label: 'آماده چاپ' },
      printing: { color: 'warning', label: 'در حال چاپ' },
      completed: { color: 'success', label: 'تکمیل شده' },
      cancelled: { color: 'error', label: 'لغو شده' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Chip label={config.label} color={config.color} size="small" />;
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

  if (!order) {
    return (
      <Alert>
        <AlertDescription>سفارش یافت نشد</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">سفارش #{(order as any).order_number || order.id}</h1>
          <p className="text-muted-foreground">
            ایجاد شده در {new Date(order.created_at).toLocaleDateString('fa-IR')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(order.status)}
          <Button
            variant="outlined"
            onClick={() => navigate('/orders')}
          >
            بازگشت
          </Button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 flex-wrap">
        {order.status === 'submitted' && (
          <Button
            onClick={handleAssignDesigner}
            disabled={actionLoading === 'assign'}
          >
            {actionLoading === 'assign' ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Edit className="h-4 w-4 mr-2" />
            )}
            تخصیص به ست‌بند
          </Button>
        )}

        {order.status === 'designer_assigned' && !setDesign && (
          <Button
            onClick={handleCreateSetDesign}
            disabled={actionLoading === 'create-set'}
          >
            {actionLoading === 'create-set' ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <FileText className="h-4 w-4 mr-2" />
            )}
            ساخت ست‌بندی
          </Button>
        )}

        {order.status === 'ready_for_review' && (
          <div className="flex gap-2">
            <Button
              onClick={() => handleCustomerApproval('approved')}
              disabled={actionLoading === 'approved'}
              variant="contained"
            >
              {actionLoading === 'approved' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              تأیید مشتری
            </Button>
            <Button
              onClick={() => handleCustomerApproval('rejected')}
              disabled={actionLoading === 'rejected'}
              variant="contained"
              color="error"
            >
              {actionLoading === 'rejected' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <XCircle className="h-4 w-4 mr-2" />
              )}
              رد سفارش
            </Button>
          </div>
        )}

        {order.status === 'setdesign_in_progress' && (
          <div>
            <input
              type="file"
              accept=".pdf,.jpg,.png,.ai,.psd"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadFinalFile(file);
              }}
              className="hidden"
              id="final-file-upload"
            />
            <Button
              onClick={() => document.getElementById('final-file-upload')?.click()}
              disabled={actionLoading === 'upload'}
            >
              {actionLoading === 'upload' ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              آپلود فایل نهایی
            </Button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="details">جزئیات</TabsTrigger>
          <TabsTrigger value="setdesign">ست‌بندی</TabsTrigger>
          <TabsTrigger value="files">فایل‌ها</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>اطلاعات سفارش</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">شماره سفارش:</span>
                  <span className="font-medium">{(order as any).order_number || order.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">وضعیت:</span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">مشتری:</span>
                  <span className="font-medium">{order.customer?.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تاریخ تحویل:</span>
                  <span className="font-medium">
                    {order.due_date ? new Date(order.due_date).toLocaleDateString('fa-IR') : 'تعیین نشده'}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>وضعیت پرداخت</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">وضعیت:</span>
                  <Chip
                    label={order.payment_status === 'paid' ? 'پرداخت شده' : 'پرداخت نشده'}
                    color={order.payment_status === 'paid' ? 'success' : 'error'}
                    size="small"
                  />
                </div>
                {order.payment_status === 'unpaid' && (
                  <Button className="w-full mt-4">
                    پرداخت آنلاین
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>جزئیات سفارش</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">توضیحات:</h4>
                <p className="text-muted-foreground">{(order as any).description || order.notes || 'توضیحی ارائه نشده'}</p>
              </div>

              {(order as any).measurements && (
                <div>
                  <h4 className="font-medium mb-2">اندازه‌گیری‌ها:</h4>
                  <pre className="bg-muted p-4 rounded-md text-sm">
                    {JSON.stringify((order as any).measurements, null, 2)}
                  </pre>
                </div>
              )}

              {(order as any).special_instructions && (
                <div>
                  <h4 className="font-medium mb-2">دستورالعمل‌های خاص:</h4>
                  <p className="text-muted-foreground">{(order as any).special_instructions}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="setdesign" className="space-y-4">
          {setDesign ? (
            <Card>
              <CardHeader>
                <CardTitle>وضعیت ست‌بندی</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">وضعیت:</span>
                  <Chip label={setDesign.status} color="default" size="small" />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تخصیص یافته به:</span>
                  <span className="font-medium">
                    {setDesign.assigned_to?.first_name} {setDesign.assigned_to?.last_name}
                  </span>
                </div>
                {setDesign.notes && (
                  <div>
                    <h4 className="font-medium mb-2">یادداشت‌ها:</h4>
                    <p className="text-muted-foreground">{setDesign.notes}</p>
                  </div>
                )}
                {setDesign.preview_file && (
                  <div>
                    <h4 className="font-medium mb-2">پیش‌نمایش:</h4>
                    <img
                      src={setDesign.preview_file}
                      alt="پیش‌نمایش ست‌بندی"
                      className="max-w-full h-auto rounded-md"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">هنوز ست‌بندی ایجاد نشده است</p>
                {order.status === 'designer_assigned' && (
                  <Button
                    onClick={handleCreateSetDesign}
                    className="mt-4"
                    disabled={actionLoading === 'create-set'}
                  >
                    ایجاد ست‌بندی
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="files" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>فایل‌های سفارش</CardTitle>
            </CardHeader>
            <CardContent>
              {(order as any).customer_files && (order as any).customer_files.length > 0 ? (
                <div className="space-y-2">
                  {(order as any).customer_files.map((file: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">{file}</span>
                      <Button variant="outlined" size="small">
                        دانلود
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  فایلی آپلود نشده است
                </p>
              )}

              {order.final_file && (
                <div className="mt-4 p-4 border rounded bg-muted">
                  <h4 className="font-medium mb-2">فایل نهایی:</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{order.final_file}</span>
                    <Button variant="outlined" size="small">
                      دانلود
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OrderDetail;
