import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Alert,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';

interface CustomerApprovalDialogProps {
  open: boolean;
  onClose: () => void;
  order: {
    id: string;
    status: string;
    customer_approval_status: string;
    final_file?: string;
    sections: Array<{
      id: string;
      location: {
        name: string;
      };
      color: string;
      notes?: string;
      sizes: Array<{
        size: string;
        quantity: number;
      }>;
    }>;
  };
}

const APPROVAL_STATUSES = [
  { value: 'approved', label: 'تأیید', color: 'success', icon: ApproveIcon },
  { value: 'rejected', label: 'رد', color: 'error', icon: RejectIcon },
  { value: 'needs_revision', label: 'نیاز به اصلاح', color: 'warning', icon: EditIcon },
];

export const CustomerApprovalDialog: React.FC<CustomerApprovalDialogProps> = ({
  open,
  onClose,
  order,
}) => {
  const [approvalStatus, setApprovalStatus] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const queryClient = useQueryClient();

  // Customer approval mutation
  const approvalMutation = useMutation({
    mutationFn: ({ orderId, status, feedback }: { orderId: string; status: string; feedback?: string }) =>
      ordersApi.customerApproval(orderId, status, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', order.id] });
      onClose();
      setApprovalStatus('');
      setFeedback('');
    },
  });

  const handleSubmit = () => {
    if (approvalStatus) {
      approvalMutation.mutate({
        orderId: order.id,
        status: approvalStatus,
        feedback: feedback || undefined,
      });
    }
  };

  const handleClose = () => {
    onClose();
    setApprovalStatus('');
    setFeedback('');
  };

  const canApprove = order.status === 'ready_to_print' && order.final_file;

  if (!canApprove) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          تأیید طرح
        </DialogTitle>
        
        <DialogContent>
          <Alert severity="warning">
            این سفارش هنوز آماده تأیید نیست. لطفاً منتظر بمانید تا طراح فایل نهایی را آپلود کند.
          </Alert>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        تأیید طرح نهایی
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            سفارش #{order.id}
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    جزئیات سفارش
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      تعداد بخش‌ها: {order.sections.length}
                    </Typography>
                  </Box>

                  {order.sections.map((section, index) => (
                    <Box key={section.id} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        بخش {index + 1}: {section.location.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        رنگ: {section.color}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        {section.sizes.map((size, sizeIndex) => (
                          <Chip
                            key={sizeIndex}
                            label={`${size.size}: ${size.quantity} عدد`}
                            size="small"
                            sx={{ mr: 1, mb: 1 }}
                          />
                        ))}
                      </Box>
                      {section.notes && (
                        <Typography variant="caption" color="text.secondary">
                          یادداشت: {section.notes}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    فایل نهایی
                  </Typography>
                  
                  {order.final_file ? (
                    <Box>
                      <Alert severity="success" sx={{ mb: 2 }}>
                        فایل نهایی آماده است
                      </Alert>
                      
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        href={order.final_file}
                        download
                        sx={{ mb: 2 }}
                      >
                        دانلود فایل نهایی
                      </Button>
                      
                      <Typography variant="body2" color="text.secondary">
                        لطفاً فایل را بررسی کنید و در صورت رضایت، تأیید کنید.
                      </Typography>
                    </Box>
                  ) : (
                    <Alert severity="warning">
                      فایل نهایی هنوز آپلود نشده است.
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            نظر شما
          </Typography>
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>وضعیت تأیید</InputLabel>
            <Select
              value={approvalStatus}
              onChange={(e) => setApprovalStatus(e.target.value)}
            >
              {APPROVAL_STATUSES.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <status.icon color={status.color as any} />
                    {status.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="نظر یا پیشنهاد (اختیاری)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="در صورت نیاز به اصلاح، لطفاً توضیح دهید..."
            helperText="پس از تایید، سفارش به مرحله چاپ می‌رود؛ درخواست اصلاح ممکن است هزینه داشته باشد."
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          انصراف
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!approvalStatus || approvalMutation.isPending}
        >
          {approvalMutation.isPending ? 'در حال ارسال...' : 'ارسال نظر'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
