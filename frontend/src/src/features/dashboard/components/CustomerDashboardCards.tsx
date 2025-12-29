import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Grid,
  Avatar,
  CircularProgress,
  Alert,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  CheckCircle as ApproveIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  AccessTime as TimeIcon,
  Done as DoneIcon,
  Pending as PendingIcon,
  Assignment as AssignedIcon,
  Print as PrintIcon,
  LocalShipping as DeliveredIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { useAuth } from '../../../contexts/AuthContext';
import { Skeleton } from '@mui/material';

interface CustomerDashboardCardsProps {
  onViewOrder?: (orderId: string) => void;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'submitted':
      return <PendingIcon color="primary" />;
    case 'designer_assigned':
      return <AssignedIcon color="info" />;
    case 'setdesign_in_progress':
      return <EditIcon color="warning" />;
    case 'ready_for_review':
    case 'customer_approved':
      return <PrintIcon color="warning" />;
    case 'printed':
      return <DoneIcon color="success" />;
    case 'delivered':
      return <DeliveredIcon color="success" />;
    default:
      return <TimeIcon color="disabled" />;
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'submitted':
      return 'ثبت شده';
    case 'designer_assigned':
      return 'تخصیص یافته';
    case 'setdesign_in_progress':
      return 'در حال طراحی';
    case 'ready_for_review':
      return 'در انتظار تایید';
    case 'customer_approved':
      return 'تایید شده';
    case 'printed':
      return 'چاپ شده';
    case 'delivered':
      return 'تحویل شده';
    default:
      return status;
  }
};

const getStatusColor = (status: string): 'primary' | 'info' | 'warning' | 'success' | 'default' => {
  switch (status) {
    case 'submitted':
      return 'primary';
    case 'designer_assigned':
      return 'info';
    case 'setdesign_in_progress':
    case 'ready_for_review':
      return 'warning';
    case 'customer_approved':
    case 'printed':
    case 'delivered':
      return 'success';
    default:
      return 'default';
  }
};

export const CustomerDashboardCards: React.FC<CustomerDashboardCardsProps> = ({ onViewOrder }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Fetch orders pending customer approval
  const { data: pendingApprovalData, isLoading: pendingLoading } = useQuery({
    queryKey: ['orders', 'pending-approval'],
    queryFn: async () => {
      const response = await ordersApi.getOrders({
        customer_approval_status: 'pending',
        status: 'ready_for_review',
        page_size: 1,
        ordering: '-updated_at',
      });
      return response.data;
    },
    enabled: !!user,
  });

  const pendingOrder = pendingApprovalData?.results?.[0];

  // Fetch latest order for status timeline
  const { data: latestOrderData, isLoading: latestLoading } = useQuery({
    queryKey: ['orders', 'latest'],
    queryFn: async () => {
      const response = await ordersApi.getOrders({
        page_size: 1,
        ordering: '-created_at',
      });
      return response.data;
    },
    enabled: !!user,
  });

  const latestOrder = latestOrderData?.results?.[0];

  const handleViewOrder = (orderId: string) => {
    if (onViewOrder) {
      onViewOrder(orderId);
    } else {
      navigate(`/orders/${orderId}`);
    }
  };

  const handleApprove = (orderId: string) => {
    navigate(`/orders/${orderId}?action=approve`);
  };

  const handleRequestRevision = (orderId: string) => {
    navigate(`/orders/${orderId}?action=revision`);
  };

  return (
    <Grid container spacing={2}>
      {/* کارت سفارش جدید */}
      <Grid item xs={12}>
        <Card
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            cursor: 'pointer',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'scale(1.02)',
            },
          }}
          onClick={() => navigate('/orders/new')}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h5" gutterBottom fontWeight="bold">
                  سفارش جدید
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  ثبت سفارش چاپ جدید در چند قدم ساده
                </Typography>
              </Box>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                }}
              >
                <AddIcon sx={{ fontSize: 32 }} />
              </Avatar>
            </Box>
          </CardContent>
          <CardActions sx={{ px: 3, pb: 2 }}>
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<AddIcon />}
              sx={{
                bgcolor: 'white',
                color: '#667eea',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.9)',
                },
              }}
            >
              شروع سفارش جدید
            </Button>
          </CardActions>
        </Card>
      </Grid>

      {/* کارت در انتظار تأیید */}
      <Grid item xs={12}>
        <Card sx={{ border: pendingOrder ? '2px solid' : '1px solid', borderColor: pendingOrder ? 'warning.main' : 'divider' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">
                در انتظار تأیید شما
              </Typography>
              {pendingOrder && (
                <Chip
                  label="نیاز به اقدام"
                  color="warning"
                  size="small"
                />
              )}
            </Box>

            {pendingLoading ? (
              <Box>
                <Skeleton variant="rectangular" height={120} sx={{ mb: 2 }} />
                <Skeleton variant="text" width="60%" />
              </Box>
            ) : pendingOrder ? (
              <Box>
                {pendingOrder.set_design?.preview_file && (
                  <Box
                    sx={{
                      width: '100%',
                      height: 200,
                      borderRadius: 2,
                      overflow: 'hidden',
                      mb: 2,
                      bgcolor: 'grey.100',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={pendingOrder.set_design.preview_file}
                      alt="پیش‌نمایش طرح"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </Box>
                )}
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  سفارش #{pendingOrder.id}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {pendingOrder.template?.title || 'سفارش شما'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<ApproveIcon />}
                    onClick={() => handleApprove(pendingOrder.id)}
                    size="small"
                  >
                    تایید
                  </Button>
                  <Button
                    variant="outlined"
                    color="warning"
                    startIcon={<EditIcon />}
                    onClick={() => handleRequestRevision(pendingOrder.id)}
                    size="small"
                  >
                    اصلاح
                  </Button>
                  <Button
                    variant="text"
                    startIcon={<ViewIcon />}
                    onClick={() => handleViewOrder(pendingOrder.id)}
                    size="small"
                  >
                    مشاهده
                  </Button>
                </Box>
              </Box>
            ) : (
              <Alert severity="info" sx={{ mb: 2 }}>
                سفارشی در انتظار تأیید شما نیست
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* کارت آخرین وضعیت */}
      {latestOrder && (
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                آخرین وضعیت
              </Typography>

              {latestLoading ? (
                <Box>
                  <Skeleton variant="rectangular" height={100} />
                </Box>
              ) : latestOrder ? (
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        سفارش #{latestOrder.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {latestOrder.template?.title || 'سفارش'}
                      </Typography>
                    </Box>
                    <Chip
                      label={getStatusLabel(latestOrder.status)}
                      color={getStatusColor(latestOrder.status)}
                      size="small"
                      icon={getStatusIcon(latestOrder.status)}
                    />
                  </Box>

                  {/* Timeline کوچک */}
                  <Box sx={{ position: 'relative', pr: 3, mb: 2 }}>
                    {[
                      { status: 'submitted', label: 'ثبت شده', time: latestOrder.created_at },
                      latestOrder.assigned_to && { status: 'assigned', label: 'تخصیص یافته' },
                      latestOrder.set_design && { status: 'designing', label: 'در حال طراحی' },
                      latestOrder.status === 'ready_to_print' && { status: 'ready_to_print', label: 'آماده چاپ' },
                      latestOrder.status === 'printed' && { status: 'printed', label: 'چاپ شده' },
                      latestOrder.status === 'delivered' && { status: 'delivered', label: 'تحویل شده' },
                    ]
                      .filter(Boolean)
                      .map((step: any, index: number, arr: any[]) => (
                        <Box
                          key={step.status}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            mb: 1.5,
                          }}
                        >
                          <Box
                            sx={{
                              position: 'relative',
                              mr: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor: step.status === latestOrder.status ? 'primary.main' : 'grey.300',
                                color: step.status === latestOrder.status ? 'white' : 'grey.600',
                              }}
                            >
                              {getStatusIcon(step.status)}
                            </Avatar>
                            {index < arr.length - 1 && (
                              <Box
                                sx={{
                                  width: 2,
                                  height: 30,
                                  bgcolor: step.status === latestOrder.status ? 'primary.main' : 'grey.300',
                                  mt: 0.5,
                                }}
                              />
                            )}
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {step.label}
                            </Typography>
                            {step.time && (
                              <Typography variant="caption" color="text.secondary">
                                {new Date(step.time).toLocaleDateString('fa-IR')}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ))}
                  </Box>

                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ViewIcon />}
                    onClick={() => handleViewOrder(latestOrder.id)}
                  >
                    مشاهده جزئیات
                  </Button>
                </Box>
              ) : null}
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );
};

