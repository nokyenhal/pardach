import React from 'react';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  AccessTime as TimeIcon,
  LocalShipping as ShippingIcon,
  Print as PrintIcon,
  DesignServices as DesignIcon,
  Assignment as AssignmentIcon,
  Description as DescriptionIcon,
  CheckCircleOutline as CompleteIcon,
} from '@mui/icons-material';
import { OrderStatus } from '../../../shared/types/orders.types';

interface OrderTimelineProps {
  currentStatus: OrderStatus;
  orderCreatedAt?: string;
  assignedAt?: string;
  designStartedAt?: string;
  readyToPrintAt?: string;
  printedAt?: string;
  deliveredAt?: string;
  customerApprovalStatus?: string;
  setDesignStatus?: string; // وضعیت ست‌بندی
}

interface TimelineStep {
  key: OrderStatus | 'customer_approval';
  label: string;
  description: string;
  icon: React.ReactNode;
  completedAt?: string;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  currentStatus,
  orderCreatedAt,
  assignedAt,
  designStartedAt,
  readyToPrintAt,
  printedAt,
  deliveredAt,
  customerApprovalStatus,
  setDesignStatus,
}) => {
  // تعریف مراحل سفارش
  const allSteps: TimelineStep[] = [
    {
      key: 'submitted',
      label: 'ثبت سفارش',
      description: 'سفارش شما با موفقیت ثبت شد',
      icon: <DescriptionIcon />,
      completedAt: orderCreatedAt,
    },
    {
      key: 'designer_assigned',
      label: 'تخصیص ست‌بند',
      description: 'یک ست‌بند به سفارش شما اختصاص داده شد',
      icon: <AssignmentIcon />,
      completedAt: assignedAt,
    },
    {
      key: 'setdesign_in_progress',
      label: 'در حال ست‌بندی',
      description: 'ست‌بند در حال کار روی سفارش شما است',
      icon: <DesignIcon />,
      completedAt: designStartedAt,
    },
    {
      key: 'customer_approval',
      label: 'تأیید مشتری',
      description: 'در انتظار تأیید نهایی شما',
      icon: <CheckCircleIcon />,
    },
    {
      key: 'ready_for_review',
      label: 'آماده چاپ',
      description: 'ست‌بندی تکمیل شد و آماده ارسال به چاپ است',
      icon: <PrintIcon />,
      completedAt: readyToPrintAt,
    },
    {
      key: 'printed',
      label: 'چاپ شده',
      description: 'محصول شما با موفقیت چاپ شد',
      icon: <PrintIcon />,
      completedAt: printedAt,
    },
    {
      key: 'delivered',
      label: 'تحویل شده',
      description: 'سفارش شما با موفقیت تحویل داده شد',
      icon: <ShippingIcon />,
      completedAt: deliveredAt,
    },
  ];

  // تعیین وضعیت هر مرحله
  const getStepStatus = (step: TimelineStep): 'completed' | 'active' | 'pending' => {
    const statusOrder: OrderStatus[] = [
      'draft',
      'submitted',
      'designer_assigned',
      'setdesign_in_progress',
      'ready_for_review',
      'printed',
      'delivered',
    ];

    const currentIndex = statusOrder.indexOf(currentStatus);
    const stepIndex = statusOrder.indexOf(step.key as OrderStatus);

    if (step.key === 'customer_approval') {
      // مرحله تأیید مشتری بین designing و ready_to_print است
      if (currentStatus === 'ready_for_review' || currentStatus === 'printed' || currentStatus === 'delivered') {
        return customerApprovalStatus === 'approved' ? 'completed' : 'pending';
      }
      if (currentStatus === 'setdesign_in_progress' && setDesignStatus === 'review') {
        return 'active';
      }
      return 'pending';
    }

    if (stepIndex === -1) return 'pending';
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  // محاسبه درصد پیشرفت
  const getProgress = (): number => {
    const statusOrder: (OrderStatus | 'customer_approval')[] = [
      'submitted',
      'designer_assigned',
      'setdesign_in_progress',
      'customer_approval',
      'ready_for_review',
      'printed',
      'delivered',
    ];

    const currentIndex = statusOrder.findIndex((s) => s === currentStatus ||
      (currentStatus === 'ready_for_review' && s === 'customer_approval'));

    if (currentIndex === -1) return 0;

    // اگر customer_approval تکمیل شده باشد، یک مرحله اضافی حساب می‌شود
    const progressSteps = currentStatus === 'ready_for_review' && customerApprovalStatus === 'approved'
      ? currentIndex + 1
      : currentIndex;

    return Math.round(((progressSteps + 1) / statusOrder.length) * 100);
  };

  // فیلتر کردن مراحل بر اساس وضعیت فعلی
  const visibleSteps = allSteps.filter((step, index) => {
    // اگر مرحله تأیید مشتری فعال یا تکمیل نشده، نمایش نده
    if (step.key === 'customer_approval' &&
      (currentStatus === 'submitted' || currentStatus === 'designer_assigned')) {
      return false;
    }
    return true;
  });

  const progress = getProgress();

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            پیگیری سفارش
          </Typography>
          <Chip
            label={`${progress}% تکمیل شده`}
            color="primary"
            variant="outlined"
          />
        </Box>

        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 8,
            borderRadius: 4,
            mb: 3,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 4,
            },
          }}
        />

        <Stepper orientation="vertical" activeStep={visibleSteps.findIndex(s => getStepStatus(s) === 'active')}>
          {visibleSteps.map((step, index) => {
            const status = getStepStatus(step);
            const isCompleted = status === 'completed';
            const isActive = status === 'active';
            const isPending = status === 'pending';

            return (
              <Step
                key={step.key}
                completed={isCompleted}
                active={isActive}
              >
                <StepLabel
                  StepIconComponent={() => (
                    <Avatar
                      sx={{
                        bgcolor: isCompleted
                          ? 'success.main'
                          : isActive
                            ? 'primary.main'
                            : 'grey.300',
                        width: 40,
                        height: 40,
                      }}
                    >
                      {isCompleted ? (
                        <CheckCircleIcon sx={{ color: 'white' }} />
                      ) : isActive ? (
                        <TimeIcon sx={{ color: 'white' }} />
                      ) : (
                        <RadioButtonUncheckedIcon sx={{ color: 'white' }} />
                      )}
                    </Avatar>
                  )}
                  icon={step.icon}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="subtitle1" fontWeight={isActive ? 'bold' : 'normal'}>
                      {step.label}
                    </Typography>
                    {isCompleted && step.completedAt && (
                      <Chip
                        label={new Date(step.completedAt).toLocaleDateString('fa-IR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    )}
                    {isActive && (
                      <Chip
                        label="در حال انجام"
                        size="small"
                        color="primary"
                      />
                    )}
                  </Box>
                </StepLabel>
                <StepContent>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {step.description}
                  </Typography>
                  {step.key === 'customer_approval' && isActive && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                      <Typography variant="body2" color="warning.dark">
                        لطفاً فایل‌های ست‌بندی را بررسی کرده و در صورت تأیید، اقدام به تأیید نهایی کنید.
                      </Typography>
                    </Box>
                  )}
                </StepContent>
              </Step>
            );
          })}
        </Stepper>
      </CardContent>
    </Card>
  );
};

