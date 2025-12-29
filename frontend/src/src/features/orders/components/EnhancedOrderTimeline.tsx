import React from 'react';
import {
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Chip,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  Assignment as AssignmentIcon,
  Edit as EditIcon,
  Print as PrintIcon,
  LocalShipping as ShippingIcon,
  Payment as PaymentIcon,
  CheckCircleOutline as PendingIcon,
} from '@mui/icons-material';

interface TimelineStep {
  status: string;
  label: string;
  description?: string;
  timestamp?: string;
  completed: boolean;
  active: boolean;
  icon: React.ReactNode;
}

interface EnhancedOrderTimelineProps {
  status: string;
  customerApprovalStatus?: string;
  setDesignStatus?: string;
  paymentStatus?: string;
  orderCreatedAt: string;
  assignedAt?: string;
  designStartedAt?: string;
  readyToPrintAt?: string;
  printedAt?: string;
  deliveredAt?: string;
  customerApprovedAt?: string;
  paymentCompletedAt?: string;
}

export const EnhancedOrderTimeline: React.FC<EnhancedOrderTimelineProps> = ({
  status,
  customerApprovalStatus,
  setDesignStatus,
  paymentStatus,
  orderCreatedAt,
  assignedAt,
  designStartedAt,
  readyToPrintAt,
  printedAt,
  deliveredAt,
  customerApprovedAt,
  paymentCompletedAt,
}) => {
  const getStatusIcon = (stepStatus: string, completed: boolean, active: boolean) => {
    if (completed) {
      return <CheckCircleIcon color="success" />;
    }
    if (active) {
      return <AccessTimeIcon color="primary" />;
    }
    return <PendingIcon color="disabled" />;
  };

  const steps: TimelineStep[] = [
    {
      status: 'submitted',
      label: 'ثبت سفارش',
      description: 'سفارش شما با موفقیت ثبت شد',
      timestamp: orderCreatedAt,
      completed: ['submitted', 'assigned', 'designing', 'ready_to_print', 'printed', 'delivered'].includes(status),
      active: status === 'submitted',
      icon: <CheckCircleIcon />,
    },
    {
      status: 'assigned',
      label: 'تخصیص طراح',
      description: assignedAt ? 'طراح به سفارش اختصاص یافت' : 'در انتظار تخصیص طراح',
      timestamp: assignedAt,
      completed: ['assigned', 'designing', 'ready_to_print', 'printed', 'delivered'].includes(status),
      active: status === 'assigned',
      icon: <AssignmentIcon />,
    },
    {
      status: 'designing',
      label: 'در حال طراحی',
      description: setDesignStatus === 'in_progress' ? 'طراح در حال طراحی است' : 'در انتظار شروع طراحی',
      timestamp: designStartedAt,
      completed: ['designing', 'ready_to_print', 'printed', 'delivered'].includes(status),
      active: status === 'designing',
      icon: <EditIcon />,
    },
    {
      status: 'customer_approval',
      label: 'تأیید مشتری',
      description:
        customerApprovalStatus === 'pending'
          ? 'در انتظار تأیید شما'
          : customerApprovalStatus === 'approved'
          ? 'تأیید شده'
          : customerApprovalStatus === 'needs_revision'
          ? 'نیاز به اصلاح'
          : 'در انتظار طراحی',
      timestamp: customerApprovedAt,
      completed: customerApprovalStatus === 'approved',
      active: customerApprovalStatus === 'pending' && status === 'ready_to_print',
      icon: <CheckCircleIcon />,
    },
    {
      status: 'ready_to_print',
      label: 'آماده چاپ',
      description: 'طرح آماده چاپ است',
      timestamp: readyToPrintAt,
      completed: ['ready_to_print', 'printed', 'delivered'].includes(status),
      active: status === 'ready_to_print',
      icon: <PrintIcon />,
    },
    {
      status: 'printed',
      label: 'چاپ شده',
      description: 'سفارش چاپ شد',
      timestamp: printedAt,
      completed: ['printed', 'delivered'].includes(status),
      active: status === 'printed',
      icon: <PrintIcon />,
    },
    {
      status: 'payment',
      label: 'پرداخت',
      description:
        paymentStatus === 'paid'
          ? 'پرداخت کامل شده'
          : paymentStatus === 'partial'
          ? 'پرداخت جزئی'
          : 'در انتظار پرداخت',
      timestamp: paymentCompletedAt,
      completed: paymentStatus === 'paid',
      active: paymentStatus === 'partial',
      icon: <PaymentIcon />,
    },
    {
      status: 'delivered',
      label: 'تحویل شده',
      description: 'سفارش تحویل داده شد',
      timestamp: deliveredAt,
      completed: status === 'delivered',
      active: false,
      icon: <ShippingIcon />,
    },
  ];

  const activeStepIndex = steps.findIndex(step => step.active || (!step.completed && steps.indexOf(step) === steps.findIndex(s => s.completed === false)));

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        تایم‌لاین سفارش
      </Typography>
      
      <Stepper activeStep={activeStepIndex} orientation="vertical" sx={{ mt: 2 }}>
        {steps.map((step, index) => (
          <Step key={step.status} completed={step.completed} active={step.active}>
            <StepLabel
              icon={
                <Avatar
                  sx={{
                    bgcolor: step.completed ? 'success.main' : step.active ? 'primary.main' : 'grey.300',
                    color: 'white',
                  }}
                >
                  {step.icon}
                </Avatar>
              }
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={step.active || step.completed ? 'bold' : 'normal'}>
                  {step.label}
                </Typography>
                {step.description && (
                  <Typography variant="body2" color="text.secondary">
                    {step.description}
                  </Typography>
                )}
                {step.timestamp && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {new Date(step.timestamp).toLocaleDateString('fa-IR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                )}
                {step.status === 'customer_approval' && customerApprovalStatus === 'pending' && (
                  <Chip
                    label="نیاز به اقدام"
                    color="warning"
                    size="small"
                    sx={{ mt: 1 }}
                  />
                )}
              </Box>
            </StepLabel>
            <StepContent>
              {step.active && (
                <LinearProgress sx={{ mt: 1, mb: 2 }} />
              )}
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
};

