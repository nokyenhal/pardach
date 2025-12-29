import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Divider,
  Avatar,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
} from '@mui/material';
import {
  Edit as EditIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarTodayIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  WhatsApp as WhatsAppIcon,
  Telegram as TelegramIcon,
  Add as AddIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  History as HistoryIcon,
  Receipt as ReceiptIcon,
  LocalShipping as LocalShippingIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '../../../services/api/customers';
import { ordersApi } from '../../../services/api/orders';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  address?: string;
  type: 'individual' | 'corporate';
  status: 'active' | 'inactive' | 'vip';
  priority: 'low' | 'medium' | 'high';
  nationalId?: string;
  postalCode?: string;
  province?: string;
  telegram?: string;
  whatsapp?: string;
  referralSource?: string;
  notes?: string;
  orderCount: number;
  totalAmount: number;
  averageOrder: number;
  createdAt: string;
  lastOrderDate?: string;
  isActive: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  deliveryDate?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Partial<Customer>>({});

  // Fetch customer data
  const { data: customerResponse, isLoading: customerLoading, error: customerError } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => customersApi.getById(id!),
    enabled: !!id,
  });

  const customer = (customerResponse as any)?.data || customerResponse as any;

  // Fetch customer orders
  const { data: ordersResponse, isLoading: ordersLoading } = useQuery({
    queryKey: ['customer-orders', id],
    queryFn: async () => {
      const response = await ordersApi.getOrders({ customer: id! });
      return Array.isArray(response?.data?.results) ? response.data.results : (response?.data || []);
    },
    enabled: !!id,
  });

  const orders = Array.isArray(ordersResponse) ? ordersResponse : [];

  // Update customer mutation
  const updateCustomerMutation = useMutation({
    mutationFn: (data: Partial<Customer>) => customersApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      setEditDialogOpen(false);
      setEditingCustomer({});
    },
  });

  const handleEdit = () => {
    setEditingCustomer((customer as any) || {});
    setEditDialogOpen(true);
  };

  const handleSave = () => {
    updateCustomerMutation.mutate(editingCustomer);
  };

  const handleCancel = () => {
    setEditDialogOpen(false);
    setEditingCustomer({});
  };

  if (customerLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (customerError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        خطا در بارگذاری اطلاعات مشتری: {customerError instanceof Error ? customerError.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  if (!customer) {
    return (
      <Alert severity="info" sx={{ m: 2 }}>
        در حال بارگذاری...
      </Alert>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip': return 'warning';
      case 'inactive': return 'error';
      default: return 'success';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: '2rem' }}>
                {(customer as any).name?.charAt(0) || (customer as any).username?.charAt(0) || '?'}
              </Avatar>
              <Box>
                <Typography variant="h4" component="h1" gutterBottom>
                  {(customer as any).name || (customer as any).username || 'نامشخص'}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Chip
                    icon={(customer as any).type === 'corporate' ? <BusinessIcon /> : <PersonIcon />}
                    label={(customer as any).type === 'corporate' ? 'شرکتی' : 'فردی'}
                    color={(customer as any).type === 'corporate' ? 'primary' : 'default'}
                    variant="outlined"
                  />
                  <Chip
                    label={(customer as any).status || (customer as any).isActive ? 'فعال' : 'غیرفعال'}
                    color={getStatusColor((customer as any).status || ((customer as any).isActive ? 'active' : 'inactive')) as any}
                    variant="outlined"
                  />
                  {(customer as any).priority && (
                    <Chip
                      label={(customer as any).priority}
                      color={getPriorityColor((customer as any).priority) as any}
                      variant="outlined"
                    />
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  عضو از {new Date((customer as any).createdAt || (customer as any).created_at || new Date()).toLocaleDateString('fa-IR')}
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={handleEdit}
            >
              ویرایش
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.main" fontWeight="bold">
                {(customer as any).orderCount || orders.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                تعداد سفارشات
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {new Intl.NumberFormat('fa-IR').format((customer as any).totalAmount || (customer as any).total_spent || 0)} تومان
              </Typography>
              <Typography variant="body2" color="text.secondary">
                مجموع خرید
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main" fontWeight="bold">
                {new Intl.NumberFormat('fa-IR').format((customer as any).averageOrder || 0)} تومان
              </Typography>
              <Typography variant="body2" color="text.secondary">
                میانگین سفارش
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {(customer as any).lastOrderDate || (customer as any).last_order_date ? new Date((customer as any).lastOrderDate || (customer as any).last_order_date).toLocaleDateString('fa-IR') : 'بدون سفارش'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                آخرین سفارش
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="اطلاعات شخصی" />
            <Tab label="سفارشات" />
            <Tab label="تاریخچه" />
            <Tab label="یادداشت‌ها" />
          </Tabs>
        </Box>

        <CardContent>
          {/* Personal Information Tab */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              {/* Contact Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon color="primary" />
                  اطلاعات تماس
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <PhoneIcon color="action" />
                  <Typography variant="body1">{(customer as any).phone || ''}</Typography>
                </Box>
                {(customer as any).email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <EmailIcon color="action" />
                    <Typography variant="body1">{(customer as any).email}</Typography>
                  </Box>
                )}
                {(customer as any).telegram && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TelegramIcon color="action" />
                    <Typography variant="body1">{(customer as any).telegram}</Typography>
                  </Box>
                )}
                {(customer as any).whatsapp && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <WhatsAppIcon color="action" />
                    <Typography variant="body1">{(customer as any).whatsapp}</Typography>
                  </Box>
                )}
              </Grid>

              {/* Address Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                  <LocationIcon color="primary" />
                  اطلاعات آدرس
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1" gutterBottom>
                  <strong>شهر:</strong> {(customer as any).city || ''}
                </Typography>
                {(customer as any).province && (
                  <Typography variant="body1" gutterBottom>
                    <strong>استان:</strong> {(customer as any).province}
                  </Typography>
                )}
                {(customer as any).postalCode && (
                  <Typography variant="body1" gutterBottom>
                    <strong>کد پستی:</strong> {(customer as any).postalCode || (customer as any).zipCode || ''}
                  </Typography>
                )}
                {(customer as any).address && (
                  <Typography variant="body1" gutterBottom>
                    <strong>آدرس:</strong> {(customer as any).address}
                  </Typography>
                )}
              </Grid>

              {/* Business Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                  <BusinessIcon color="primary" />
                  اطلاعات تجاری
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1" gutterBottom>
                  <strong>نوع مشتری:</strong> {(customer as any).type === 'corporate' ? 'شرکتی' : 'فردی'}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>وضعیت:</strong> {(customer as any).status || ((customer as any).isActive ? 'فعال' : 'غیرفعال')}
                </Typography>
                {(customer as any).priority && (
                  <Typography variant="body1" gutterBottom>
                    <strong>اولویت:</strong> {(customer as any).priority}
                  </Typography>
                )}
                {(customer as any).nationalId && (
                  <Typography variant="body1" gutterBottom>
                    <strong>کد ملی:</strong> {(customer as any).nationalId}
                  </Typography>
                )}
                {(customer as any).referralSource && (
                  <Typography variant="body1" gutterBottom>
                    <strong>منبع معرفی:</strong> {(customer as any).referralSource}
                  </Typography>
                )}
              </Grid>
            </Grid>
          )}

          {/* Orders Tab */}
          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  سفارشات مشتری ({orders.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/orders/new', { state: { customerId: (customer as any).id } })}
                >
                  سفارش جدید
                </Button>
              </Box>
              
              {ordersLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : orders.length === 0 ? (
                <Alert severity="info">
                  این مشتری هنوز سفارشی ثبت نکرده است.
                </Alert>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>شماره سفارش</TableCell>
                        <TableCell>وضعیت</TableCell>
                        <TableCell>مبلغ</TableCell>
                        <TableCell>تاریخ سفارش</TableCell>
                        <TableCell>تاریخ تحویل</TableCell>
                        <TableCell>عملیات</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell>{(order as any).order_number || order.id}</TableCell>
                          <TableCell>
                            <Chip label={order.status} color="primary" size="small" />
                          </TableCell>
                          <TableCell>
                            {new Intl.NumberFormat('fa-IR').format((order as any).total_amount || order.total_amount || 0)} تومان
                          </TableCell>
                          <TableCell>
                            {new Date(order.created_at || (order as any).createdAt || new Date()).toLocaleDateString('fa-IR')}
                          </TableCell>
                          <TableCell>
                            {(order as any).delivery_date || (order as any).deliveryDate ? new Date((order as any).delivery_date || (order as any).deliveryDate).toLocaleDateString('fa-IR') : '-'}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="small"
                              startIcon={<ReceiptIcon />}
                              onClick={() => navigate(`/orders/${order.id}`)}
                            >
                              مشاهده
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* History Tab */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                تاریخچه فعالیت‌ها
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CalendarTodayIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="عضویت در سیستم"
                    secondary={new Date((customer as any).createdAt || (customer as any).created_at || new Date()).toLocaleDateString('fa-IR')}
                  />
                </ListItem>
                {((customer as any).lastOrderDate || (customer as any).last_order_date) && (
                  <ListItem>
                    <ListItemIcon>
                      <ShoppingCartIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="آخرین سفارش"
                      secondary={new Date((customer as any).lastOrderDate || (customer as any).last_order_date).toLocaleDateString('fa-IR')}
                    />
                  </ListItem>
                )}
                <ListItem>
                  <ListItemIcon>
                    <AttachMoneyIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="مجموع خرید"
                    secondary={`${new Intl.NumberFormat('fa-IR').format((customer as any).totalAmount || (customer as any).total_spent || 0)} تومان`}
                  />
                </ListItem>
              </List>
            </Box>
          )}

          {/* Notes Tab */}
          {activeTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                یادداشت‌ها
              </Typography>
              {(customer as any).notes ? (
                <Paper sx={{ p: 2 }}>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {(customer as any).notes}
                  </Typography>
                </Paper>
              ) : (
                <Alert severity="info">
                  هیچ یادداشتی برای این مشتری ثبت نشده است.
                </Alert>
              )}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={handleCancel} maxWidth="md" fullWidth>
        <DialogTitle>ویرایش اطلاعات مشتری</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="نام و نام خانوادگی"
                value={editingCustomer.name || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="شماره تلفن"
                value={editingCustomer.phone || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ایمیل"
                value={editingCustomer.email || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="شهر"
                value={editingCustomer.city || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, city: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="آدرس"
                multiline
                rows={3}
                value={editingCustomer.address || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, address: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>نوع مشتری</InputLabel>
                <Select
                  value={editingCustomer.type || 'individual'}
                  label="نوع مشتری"
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, type: e.target.value as any })}
                >
                  <MenuItem value="individual">فردی</MenuItem>
                  <MenuItem value="corporate">شرکتی</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={editingCustomer.status || 'active'}
                  label="وضعیت"
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, status: e.target.value as any })}
                >
                  <MenuItem value="active">فعال</MenuItem>
                  <MenuItem value="inactive">غیرفعال</MenuItem>
                  <MenuItem value="vip">VIP</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="یادداشت‌ها"
                multiline
                rows={3}
                value={editingCustomer.notes || ''}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} startIcon={<CancelIcon />}>
            انصراف
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={updateCustomerMutation.isPending}
          >
            {updateCustomerMutation.isPending ? 'در حال ذخیره...' : 'ذخیره'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerDetailPage;
