import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, IconButton, CircularProgress, Alert } from '@mui/material';
import { Visibility as ViewIcon } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'printed':
      return 'success';
    case 'ready_to_print':
      return 'warning';
    case 'assigned':
      return 'info';
    case 'submitted':
      return 'primary';
    case 'draft':
      return 'default';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'تحویل شده';
    case 'printed':
      return 'چاپ شده';
    case 'ready_to_print':
      return 'آماده چاپ';
    case 'assigned':
      return 'تخصیص داده شده';
    case 'submitted':
      return 'ارسال شده';
    case 'draft':
      return 'پیش‌نویس';
    default:
      return status;
  }
};

export const RecentOrders = () => {
  const { data: ordersResponse, isLoading, error } = useQuery({
    queryKey: ['recent-orders'],
    queryFn: async () => {
      const response = await ordersApi.getOrders({ page_size: 5, ordering: '-created_at' });
      return response.data;
    },
  });

  const ordersData = ordersResponse;

  if (isLoading) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell colSpan={7} align="center">
                <CircularProgress />
              </TableCell>
            </TableRow>
          </TableHead>
        </Table>
      </TableContainer>
    );
  }

  if (error) {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell colSpan={7}>
                <Alert severity="error">
                  خطا در بارگذاری سفارشات: {error instanceof Error ? error.message : 'خطای ناشناخته'}
                </Alert>
              </TableCell>
            </TableRow>
          </TableHead>
        </Table>
      </TableContainer>
    );
  }

  const orders = Array.isArray(ordersData?.results) ? ordersData.results : (Array.isArray(ordersData) ? ordersData : []);

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>شماره سفارش</TableCell>
            <TableCell>مشتری</TableCell>
            <TableCell>محصول</TableCell>
            <TableCell>وضعیت</TableCell>
            <TableCell>مبلغ</TableCell>
            <TableCell>تاریخ</TableCell>
            <TableCell>عملیات</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order: any) => (
            <TableRow key={order.id}>
              <TableCell>{order.order_number || order.id}</TableCell>
              <TableCell>{order.customer?.name || 'نامشخص'}</TableCell>
              <TableCell>{(order.sections?.length || order.items?.length || 0)} آیتم</TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(order.status)}
                  color={getStatusColor(order.status) as any}
                  size="small"
                />
              </TableCell>
              <TableCell>{order.total_amount?.toLocaleString() || 0} تومان</TableCell>
              <TableCell>{new Date(order.created_at).toLocaleDateString('fa-IR')}</TableCell>
              <TableCell>
                <IconButton size="small">
                  <ViewIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
