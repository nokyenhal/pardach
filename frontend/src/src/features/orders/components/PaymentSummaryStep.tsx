import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Divider,
  Alert,
  Checkbox,
  Chip,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Payment as PaymentIcon,
  CreditCard as CardIcon,
  LocalAtm as CashIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

interface OrderSummaryData {
  template: {
    id: string;
    title: string;
    base_price: number;
  };
  sizes?: Array<{ size: string; quantity: number }>;
  measurements?: Record<string, number>;
  designs?: Array<{ id: string; preview?: string }>;
  workshop?: {
    id: string;
    name: string;
    city?: string;
  };
  sections?: Array<{
    location: string;
    color: string;
    design?: string;
    sizes: Array<{ size: string; quantity: number; price: number }>;
  }>;
  totalAmount: number;
}

interface PaymentSummaryStepProps {
  orderData: OrderSummaryData;
  paymentMethod?: 'online' | 'onsite';
  onPaymentMethodChange: (method: 'online' | 'onsite') => void;
  onConfirmOrder: () => void;
  onBack: () => void;
  isSubmitting?: boolean;
  agreeToTerms?: boolean;
  onAgreeToTermsChange?: (agree: boolean) => void;
}

export const PaymentSummaryStep: React.FC<PaymentSummaryStepProps> = ({
  orderData,
  paymentMethod = 'onsite',
  onPaymentMethodChange,
  onConfirmOrder,
  onBack,
  isSubmitting = false,
  agreeToTerms = false,
  onAgreeToTermsChange,
}) => {
  const [selectedGateway, setSelectedGateway] = useState<'zarinpal' | 'nextpay'>('zarinpal');

  const calculateTotal = () => {
    if (orderData.sections && orderData.sections.length > 0) {
      const sectionsTotal = orderData.sections.reduce((total, section) => {
        return total + section.sizes.reduce((sectionTotal, size) => sectionTotal + (size.quantity * size.price), 0);
      }, 0);
      const tax = Math.round(sectionsTotal * 0.09);
      return sectionsTotal + tax;
    }
    return orderData.totalAmount;
  };

  const totalAmount = calculateTotal();
  const tax = Math.round((orderData.sections ? orderData.sections.reduce((total, section) => {
    return total + section.sizes.reduce((sectionTotal, size) => sectionTotal + (size.quantity * size.price), 0);
  }, 0) : orderData.totalAmount) * 0.09);
  const subtotal = totalAmount - tax;

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        خلاصه و پرداخت
      </Typography>
      
      <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
        در صورت مشکل در پرداخت، نگران نباشید—سفارش شما ذخیره شده و از اینجا ادامه می‌دهید.
      </Alert>

      <Grid container spacing={3}>
        {/* Order Summary */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                خلاصه سفارش
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="قالب"
                    secondary={orderData.template.title}
                  />
                </ListItem>
                {orderData.workshop && (
                  <ListItem>
                    <ListItemText
                      primary="کارگاه"
                      secondary={`${orderData.workshop.name}${orderData.workshop.city ? ` - ${orderData.workshop.city}` : ''}`}
                    />
                  </ListItem>
                )}
                {orderData.sizes && orderData.sizes.length > 0 && (
                  <ListItem>
                    <ListItemText
                      primary="اندازه‌ها"
                      secondary={orderData.sizes.map(s => `${s.size}×${s.quantity}`).join(', ')}
                    />
                  </ListItem>
                )}
                {orderData.designs && orderData.designs.length > 0 && (
                  <ListItem>
                    <ListItemText
                      primary="طرح‌ها"
                      secondary={`${orderData.designs.length} طرح انتخاب شده`}
                    />
                  </ListItem>
                )}
              </List>

              {orderData.sections && orderData.sections.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    بخش‌های سفارش
                  </Typography>
                  {orderData.sections.map((section, index) => (
                    <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="body2" fontWeight="bold">
                          بخش {index + 1}
                        </Typography>
                        <Chip label={section.location} size="small" />
                        <Chip label={section.color} size="small" />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        اندازه‌ها: {section.sizes.map(s => `${s.size}×${s.quantity}`).join(', ')}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                روش پرداخت
              </Typography>
              <FormControl component="fieldset">
                <RadioGroup
                  value={paymentMethod}
                  onChange={(e) => onPaymentMethodChange(e.target.value as 'online' | 'onsite')}
                >
                  <FormControlLabel
                    value="onsite"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CashIcon />
                        <Box>
                          <Typography>پرداخت حضوری</Typography>
                          <Typography variant="caption" color="text.secondary">
                            پرداخت در محل کارگاه
                          </Typography>
                        </Box>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="online"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CardIcon />
                        <Box>
                          <Typography>پرداخت آنلاین</Typography>
                          <Typography variant="caption" color="text.secondary">
                            پرداخت از طریق درگاه پرداخت
                          </Typography>
                        </Box>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              {paymentMethod === 'online' && (
                <Box sx={{ mt: 2, pl: 4 }}>
                  <FormControl component="fieldset">
                    <FormLabel component="legend">درگاه پرداخت</FormLabel>
                    <RadioGroup
                      value={selectedGateway}
                      onChange={(e) => setSelectedGateway(e.target.value as 'zarinpal' | 'nextpay')}
                    >
                      <FormControlLabel value="zarinpal" control={<Radio />} label="زرین‌پال" />
                      <FormControlLabel value="nextpay" control={<Radio />} label="نکست‌پی" />
                    </RadioGroup>
                  </FormControl>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Terms and Conditions */}
          {onAgreeToTermsChange && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={agreeToTerms}
                      onChange={(e) => onAgreeToTermsChange(e.target.checked)}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      قوانین و مقررات را خوانده و قبول می‌کنم. می‌دانم که درخواست اصلاح ممکن است هزینه داشته باشد.
                    </Typography>
                  }
                />
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Payment Summary */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 20 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                خلاصه مالی
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">قیمت پایه:</Typography>
                  <Typography variant="body2">{orderData.template.base_price.toLocaleString()} تومان</Typography>
                </Box>
                
                {orderData.sections && orderData.sections.length > 0 && (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">مجموع بخش‌ها:</Typography>
                      <Typography variant="body2">{subtotal.toLocaleString()} تومان</Typography>
                    </Box>
                    
                    <Divider sx={{ my: 1 }} />
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">مالیات (9%):</Typography>
                      <Typography variant="body2">{tax.toLocaleString()} تومان</Typography>
                    </Box>
                  </>
                )}
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">مبلغ کل:</Typography>
                  <Typography variant="h6" color="primary">
                    {totalAmount.toLocaleString()} تومان
                  </Typography>
                </Box>
              </Box>

              <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 2 }}>
                {paymentMethod === 'online'
                  ? 'پس از تأیید، به صفحه پرداخت هدایت می‌شوید'
                  : 'پس از تأیید، سفارش شما ثبت شده و می‌توانید در محل کارگاه پرداخت کنید'}
              </Alert>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={paymentMethod === 'online' ? <CardIcon /> : <CashIcon />}
                onClick={onConfirmOrder}
                disabled={isSubmitting || (onAgreeToTermsChange && !agreeToTerms)}
              >
                {isSubmitting
                  ? 'در حال ثبت...'
                  : paymentMethod === 'online'
                  ? 'پرداخت و ثبت سفارش'
                  : 'ثبت سفارش'}
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      <Alert severity="warning" icon={<WarningIcon />} sx={{ mt: 3 }}>
        پس از تایید، سفارش به مرحله چاپ می‌رود؛ درخواست اصلاح ممکن است هزینه داشته باشد.
      </Alert>
    </Box>
  );
};

