import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Typography,
  Box,
  Chip,
  IconButton,
  Button,
  Avatar,
  SwipeableDrawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Payment as PaymentIcon,
  Chat as ChatIcon,
  MoreVert as MoreIcon,
  ArrowBackIos as SwipeLeftIcon,
  ArrowForwardIos as SwipeRightIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface MobileOrderCardProps {
  order: {
    id: string;
    order_number?: string;
    template?: {
      id: string;
      title: string;
      thumbnail?: string;
    };
    status: string;
    customer_approval_status?: string;
    payment_status?: string;
    total_amount?: number;
    created_at: string;
    updated_at?: string;
    preview_image?: string;
    last_action_required?: string; // مثل "در انتظار تایید شما"
  };
  onView?: (orderId: string) => void;
  onMessage?: (orderId: string) => void;
  onPayment?: (orderId: string) => void;
  showSwipeActions?: boolean;
}

const getStatusColor = (status: string): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
  switch (status) {
    case 'submitted':
      return 'primary';
    case 'assigned':
      return 'info';
    case 'designing':
    case 'ready_to_print':
      return 'warning';
    case 'printed':
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'submitted':
      return 'ثبت شده';
    case 'assigned':
      return 'تخصیص یافته';
    case 'designing':
      return 'در حال طراحی';
    case 'ready_to_print':
      return 'آماده چاپ';
    case 'printed':
      return 'چاپ شده';
    case 'delivered':
      return 'تحویل شده';
    case 'cancelled':
      return 'لغو شده';
    default:
      return status;
  }
};

export const MobileOrderCard: React.FC<MobileOrderCardProps> = ({
  order,
  onView,
  onMessage,
  onPayment,
  showSwipeActions = true,
}) => {
  const navigate = useNavigate();
  const [swipeActionsOpen, setSwipeActionsOpen] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  const handleView = () => {
    if (onView) {
      onView(order.id);
    } else {
      navigate(`/orders/${order.id}`);
    }
  };

  const handleSwipeLeft = () => {
    // Swipe left actions
    setSwipeDirection('left');
    setSwipeActionsOpen(true);
  };

  const handleSwipeRight = () => {
    // Swipe right actions
    setSwipeDirection('right');
    setSwipeActionsOpen(true);
  };

  const needsAction = order.last_action_required || 
    (order.customer_approval_status === 'pending' && order.status === 'ready_to_print') ||
    (order.payment_status !== 'paid' && order.payment_status !== 'unpaid');

  return (
    <>
      <Card
        sx={{
          mb: 2,
          position: 'relative',
          overflow: 'hidden',
          border: needsAction ? 2 : 1,
          borderColor: needsAction ? 'warning.main' : 'divider',
          '&:active': {
            transform: 'scale(0.98)',
          },
          transition: 'transform 0.2s',
        }}
        onClick={handleView}
      >
        <Box sx={{ display: 'flex', flexDirection: 'row', height: 140 }}>
          {/* Preview Image */}
          <Box
            sx={{
              width: 120,
              minWidth: 120,
              height: '100%',
              position: 'relative',
              bgcolor: 'grey.100',
            }}
          >
            {order.preview_image || order.template?.thumbnail ? (
              <img
                src={order.preview_image || order.template?.thumbnail}
                alt={order.template?.title || 'پیش‌نمایش'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.200',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  بدون تصویر
                </Typography>
              </Box>
            )}
            {needsAction && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  bgcolor: 'warning.main',
                  color: 'white',
                  borderRadius: '50%',
                  width: 24,
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="caption" fontWeight="bold">
                  !
                </Typography>
              </Box>
            )}
          </Box>

          {/* Content */}
          <CardContent sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" noWrap>
                  {order.template?.title || `سفارش ${order.order_number || order.id}`}
                </Typography>
                <Chip
                  label={getStatusLabel(order.status)}
                  color={getStatusColor(order.status)}
                  size="small"
                  sx={{ height: 24, fontSize: '0.7rem' }}
                />
              </Box>

              {order.last_action_required && (
                <Box sx={{ mb: 1 }}>
                  <Chip
                    label={order.last_action_required}
                    color="warning"
                    size="small"
                    variant="outlined"
                    sx={{ height: 20, fontSize: '0.65rem' }}
                  />
                </Box>
              )}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                  سفارش #{order.order_number || order.id}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  •
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(order.created_at).toLocaleDateString('fa-IR')}
                </Typography>
              </Box>

              {order.total_amount && (
                <Typography variant="body2" color="primary" fontWeight="bold">
                  {order.total_amount.toLocaleString()} تومان
                </Typography>
              )}
            </Box>

            {/* Payment Status */}
            {order.payment_status && order.payment_status !== 'paid' && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                <Chip
                  label={order.payment_status === 'partial' ? 'پرداخت جزئی' : 'پرداخت نشده'}
                  color={order.payment_status === 'partial' ? 'warning' : 'error'}
                  size="small"
                  sx={{ height: 20, fontSize: '0.65rem' }}
                />
              </Box>
            )}
          </CardContent>
        </Box>

        {/* Swipe Actions Hint */}
        {showSwipeActions && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'action.hover',
              opacity: 0,
              transition: 'opacity 0.2s',
              '&:hover': {
                opacity: 0.1,
              },
            }}
          >
            <SwipeRightIcon fontSize="small" />
          </Box>
        )}
      </Card>

      {/* Swipe Actions Drawer */}
      <SwipeableDrawer
        anchor={swipeDirection === 'left' ? 'left' : 'right'}
        open={swipeActionsOpen}
        onClose={() => setSwipeActionsOpen(false)}
        onOpen={() => {}}
      >
        <Box sx={{ width: 250, pt: 2 }}>
          <List>
            <ListItem button onClick={() => { handleView(); setSwipeActionsOpen(false); }}>
              <ListItemIcon>
                <ViewIcon />
              </ListItemIcon>
              <ListItemText primary="مشاهده جزئیات" />
            </ListItem>
            {order.payment_status !== 'paid' && (
              <ListItem button onClick={() => { onPayment?.(order.id); setSwipeActionsOpen(false); }}>
                <ListItemIcon>
                  <PaymentIcon />
                </ListItemIcon>
                <ListItemText primary="پرداخت" />
              </ListItem>
            )}
            <ListItem button onClick={() => { onMessage?.(order.id); setSwipeActionsOpen(false); }}>
              <ListItemIcon>
                <ChatIcon />
              </ListItemIcon>
              <ListItemText primary="پیام" />
            </ListItem>
          </List>
        </Box>
      </SwipeableDrawer>
    </>
  );
};

