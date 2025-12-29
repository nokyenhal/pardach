import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Alert,
  CircularProgress,
  Fab,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ArrowForward as NextIcon,
  ArrowBackIos as BackIcon2,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { templatesApi } from '../../../services/api/templates';
import { SizeSelectionStep } from '../components/SizeSelectionStep';
import { DesignUploadStep } from '../components/DesignUploadStep';
import { WorkshopSelectionStep } from '../components/WorkshopSelectionStep';
import { PaymentSummaryStep } from '../components/PaymentSummaryStep';
import { useAuth } from '../../../contexts/AuthContext';

const steps = [
  'انتخاب قالب',
  'اندازه‌ها',
  'طرح/آپلود',
  'انتخاب کارگاه',
  'خلاصه/پرداخت',
];

const orderSchema = yup.object({
  template: yup.string().required('انتخاب قالب الزامی است'),
  sizes: yup.array(),
  measurements: yup.object(),
  designs: yup.array(),
  workshop: yup.string(),
  payment_method: yup.string().required('انتخاب روش پرداخت الزامی است'),
  sections: yup.array(),
});

interface CreateOrderForm {
  template: string;
  sizes?: Array<{ size: string; quantity: number }>;
  measurements?: Record<string, number>;
  designs?: Array<{ id: string; preview?: string; file?: File; location?: string; source: 'catalog' | 'upload' }>;
  workshop?: string;
  payment_method?: 'online' | 'onsite';
  sections?: Array<{
    location: string;
    color: string;
    design?: string;
    sizes: Array<{ size: string; quantity: number; price: number }>;
  }>;
  bringOwnFabric?: boolean;
  agreeToTerms?: boolean;
}

const CreateOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [orderData, setOrderData] = useState<Partial<CreateOrderForm>>({});

  const methods = useForm<CreateOrderForm>({
    resolver: yupResolver(orderSchema) as any,
    defaultValues: {
      template: '',
      payment_method: 'onsite',
      bringOwnFabric: false,
    },
  });

  const { handleSubmit, watch, setValue, getValues } = methods;

  // Fetch templates
  const { data: templatesResponse, isLoading: templatesLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const response = await templatesApi.getPublishedTemplates();
      return response.data;
    },
  });

  const templates = templatesResponse?.results || [];

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: (response) => {
      const order = response.data;
      if (orderData.payment_method === 'online') {
        // Redirect to payment page
        // TODO: Handle payment redirect
        navigate(`/orders/${order.id}?payment=pending`);
      } else {
        navigate(`/orders/${order.id}`);
      }
    },
  });

  const handleNext = () => {
    // Validate current step before moving forward
    if (activeStep === 0 && !selectedTemplate) {
      alert('لطفاً یک قالب انتخاب کنید');
      return;
    }
    if (activeStep === 1 && !orderData.sizes && !orderData.measurements) {
      alert('لطفاً اندازه‌ها را انتخاب کنید');
      return;
    }
    if (activeStep === 2 && (!orderData.designs || orderData.designs.length === 0)) {
      // Check if designs are required based on template
      alert('لطفاً حداقل یک طرح انتخاب کنید');
      return;
    }
    if (activeStep === 3 && !orderData.workshop && !orderData.bringOwnFabric) {
      alert('لطفاً یک کارگاه انتخاب کنید یا گزینه «خودم پارچه می‌آورم» را انتخاب کنید');
      return;
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t.id === templateId);
    setSelectedTemplate(template);
    setValue('template', templateId);
    setOrderData({ ...orderData, template: templateId });
  };

  const handleSizesSave = (sizes: Array<{ size: string; quantity: number }>) => {
    setOrderData({ ...orderData, sizes });
    setValue('sizes', sizes);
    handleNext();
  };

  const handleMeasurementsSave = (measurements: Record<string, number>) => {
    setOrderData({ ...orderData, measurements });
    setValue('measurements', measurements);
    handleNext();
  };

  const handleDesignsSelect = (designs: Array<{ id: string; preview?: string; file?: File; location?: string; source: 'catalog' | 'upload' }>) => {
    setOrderData({ ...orderData, designs });
    setValue('designs', designs);
  };

  const handleWorkshopSelect = (workshopId: string) => {
    setOrderData({ ...orderData, workshop: workshopId });
    setValue('workshop', workshopId);
  };

  const handleBringOwnFabricChange = (bring: boolean) => {
    setOrderData({ ...orderData, bringOwnFabric: bring });
    setValue('bringOwnFabric', bring);
  };

  const handlePaymentMethodChange = (method: 'online' | 'onsite') => {
    setOrderData({ ...orderData, payment_method: method });
    setValue('payment_method', method);
  };

  const handleAgreeToTerms = (agree: boolean) => {
    setValue('agreeToTerms', agree);
  };

  const onSubmit = async (data: CreateOrderForm) => {
    const template = templates.find((t: any) => t.id === data.template);
    
    // Build sections from the data
    const sections = data.designs?.map((design, index) => ({
      location: design.location || `section_${index + 1}`,
      color: 'white', // Default color, should be selected
      design: design.id,
      sizes: data.sizes?.map(size => ({
        size: size.size,
        quantity: size.quantity,
        price: template?.base_price || 0,
      })) || [],
    })) || [];

    const orderPayload = {
      customer: user?.id || '',
      template: data.template,
      order_type: 'online',
      workshop: data.workshop,
      notes: data.bringOwnFabric ? 'مشتری خودش پارچه می‌آورد' : undefined,
      sections: sections,
      payment_method: data.payment_method,
    };

    createOrderMutation.mutate(orderPayload as any);
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0: // انتخاب قالب
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              انتخاب قالب
            </Typography>
            {templatesLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                {templates.map((template: any) => (
                  <Paper
                    key={template.id}
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      border: selectedTemplate?.id === template.id ? 2 : 1,
                      borderColor: selectedTemplate?.id === template.id ? 'primary.main' : 'divider',
                      bgcolor: selectedTemplate?.id === template.id ? 'primary.50' : 'background.paper',
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: 2,
                      },
                    }}
                    onClick={() => handleTemplateSelect(template.id)}
                  >
                    <Typography variant="h6" gutterBottom>
                      {template.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {template.description}
                    </Typography>
                    <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                      {template.base_price.toLocaleString()} تومان
                    </Typography>
                  </Paper>
                ))}
              </Box>
            )}
          </Box>
        );

      case 1: // اندازه‌ها
        return (
          <SizeSelectionStep
            sizes={orderData.sizes}
            measurements={orderData.measurements}
            onSaveSizes={handleSizesSave}
            onSaveMeasurements={handleMeasurementsSave}
          />
        );

      case 2: // طرح/آپلود
        return (
          <DesignUploadStep
            templateSections={selectedTemplate?.sections || []}
            selectedDesigns={orderData.designs || []}
            onDesignSelect={handleDesignsSelect}
          />
        );

      case 3: // انتخاب کارگاه
        return (
          <WorkshopSelectionStep
            selectedWorkshop={orderData.workshop}
            onSelectWorkshop={handleWorkshopSelect}
            bringOwnFabric={orderData.bringOwnFabric}
            onBringOwnFabricChange={handleBringOwnFabricChange}
          />
        );

      case 4: // خلاصه/پرداخت
        return (
          <PaymentSummaryStep
            orderData={{
              template: selectedTemplate || { id: '', title: '', base_price: 0 },
              sizes: orderData.sizes,
              measurements: orderData.measurements,
              designs: orderData.designs,
              workshop: orderData.workshop ? {
                id: orderData.workshop,
                name: 'کارگاه انتخاب شده',
              } : undefined,
              sections: orderData.sections,
              totalAmount: selectedTemplate?.base_price || 0,
            }}
            paymentMethod={orderData.payment_method || 'onsite'}
            onPaymentMethodChange={handlePaymentMethodChange}
            onConfirmOrder={handleSubmit(onSubmit as any)}
            onBack={handleBack}
            isSubmitting={createOrderMutation.isPending}
            agreeToTerms={false}
            onAgreeToTermsChange={handleAgreeToTerms}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ pb: 10 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/orders')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4">
          ثبت سفارش جدید
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit as any)}>
            {renderStepContent(activeStep)}

            {activeStep !== 4 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  startIcon={<BackIcon2 />}
                >
                  قبلی
                </Button>

                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<NextIcon />}
                  disabled={
                    (activeStep === 0 && !selectedTemplate) ||
                    (activeStep === 2 && (!orderData.designs || orderData.designs.length === 0)) ||
                    (activeStep === 3 && !orderData.workshop && !orderData.bringOwnFabric)
                  }
                >
                  بعدی
                </Button>
              </Box>
            )}
          </form>
        </FormProvider>
      </Paper>

      {/* Sticky CTA Button for mobile */}
      {activeStep !== 4 && (
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 80,
            right: 16,
            display: { xs: 'flex', md: 'none' },
          }}
          onClick={handleNext}
          disabled={
            (activeStep === 0 && !selectedTemplate) ||
            (activeStep === 2 && (!orderData.designs || orderData.designs.length === 0)) ||
            (activeStep === 3 && !orderData.workshop && !orderData.bringOwnFabric)
          }
        >
          <NextIcon />
        </Fab>
      )}

      {createOrderMutation.isError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          خطا در ثبت سفارش: {(createOrderMutation.error as any)?.message || 'خطای ناشناخته'}
        </Alert>
      )}
    </Box>
  );
};

export default CreateOrderPage;

