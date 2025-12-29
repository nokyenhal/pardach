// This file has been replaced with CreateOrderPageNew.tsx
// Keeping old file for backward compatibility
import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { templatesApi } from '../../../services/api/templates';
import { designsApi } from '../../../services/api/designs';
import { OrderSectionForm } from '../components/OrderSectionForm';
import { OrderSummary } from '../components/OrderSummary';

const steps = [
  'انتخاب قالب',
  'تعریف بخش‌ها',
  'مرور و تأیید',
];

const orderSchema = yup.object({
  template: yup.string().required('انتخاب قالب الزامی است'),
  order_type: yup.string().required('نوع سفارش الزامی است'),
  notes: yup.string(),
  due_date: yup.date(),
  sections: yup.array().min(1, 'حداقل یک بخش باید تعریف شود'),
});

interface OrderSection {
  id?: string;
  design?: string;
  location: string;
  color: string;
  notes?: string;
  sizes: Array<{
    size: string;
    quantity: number;
    price: number;
  }>;
}

interface CreateOrderForm {
  template: string;
  order_type: 'online' | 'onsite' | 'phone';
  notes?: string;
  due_date?: Date;
  sections: OrderSection[];
}

const CreateOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [editingSection, setEditingSection] = useState<OrderSection | null>(null);
  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);

  const methods = useForm<CreateOrderForm>({
    resolver: yupResolver(orderSchema) as any,
    defaultValues: {
      template: '',
      order_type: 'online',
      notes: '',
      sections: [],
    },
  });

  const { handleSubmit, watch, setValue, getValues } = methods;
  const sections = watch('sections');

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
      navigate(`/orders/${order.id}`);
    },
  });

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleAddSection = () => {
    setEditingSection(null);
    setSectionDialogOpen(true);
  };

  const handleEditSection = (section: OrderSection) => {
    setEditingSection(section);
    setSectionDialogOpen(true);
  };

  const handleDeleteSection = (index: number) => {
    const newSections = sections.filter((_, i) => i !== index);
    setValue('sections', newSections);
  };

  const handleSaveSection = (section: OrderSection) => {
    if (editingSection) {
      // Edit existing section
      const index = sections.findIndex(s => s === editingSection);
      const newSections = [...sections];
      newSections[index] = section;
      setValue('sections', newSections);
    } else {
      // Add new section
      setValue('sections', [...sections, section]);
    }
    setSectionDialogOpen(false);
    setEditingSection(null);
  };

  const onSubmit = (data: CreateOrderForm) => {
    const orderData = {
      customer: '', // TODO: Get from auth context or user selection
      template: data.template,
      order_type: data.order_type,
      notes: data.notes,
      due_date: data.due_date?.toISOString(),
      sections: data.sections.map(section => ({
        location: section.location,
        design: section.design,
        color: section.color,
        notes: section.notes,
        customer_reference_image: '',
      })),
    };

    createOrderMutation.mutate(orderData as any);
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              انتخاب قالب
            </Typography>
            <Grid container spacing={3}>
              {templatesLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                templates.map((template) => (
                  <Grid item xs={12} sm={6} md={4} key={template.id}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        border: watch('template') === template.id ? 2 : 1,
                        borderColor: watch('template') === template.id ? 'primary.main' : 'divider',
                      }}
                      onClick={() => setValue('template', template.id)}
                    >
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {template.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {template.description}
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {template.base_price.toLocaleString()} تومان
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">
                بخش‌های سفارش
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddSection}
              >
                افزودن بخش
              </Button>
            </Box>

            {sections.length === 0 ? (
              <Alert severity="info">
                هیچ بخشی تعریف نشده است. لطفاً حداقل یک بخش اضافه کنید.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {sections.map((section, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          بخش {index + 1}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          موقعیت: {section.location}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          رنگ: {section.color}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          تعداد اندازه‌ها: {section.sizes.length}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <IconButton
                          size="small"
                          onClick={() => handleEditSection(section)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteSection(index)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              مرور و تأیید سفارش
            </Typography>
            <OrderSummary sections={sections} />
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/orders')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4">
          ثبت سفارش جدید
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit as any)}>
            {renderStepContent(activeStep)}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                قبلی
              </Button>

              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? 'در حال ثبت...' : 'ثبت سفارش'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={activeStep === 0 && !watch('template')}
                >
                  بعدی
                </Button>
              )}
            </Box>
          </form>
        </FormProvider>
      </Paper>

      <Dialog
        open={sectionDialogOpen}
        onClose={() => setSectionDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingSection ? 'ویرایش بخش' : 'افزودن بخش جدید'}
        </DialogTitle>
        <DialogContent>
          <OrderSectionForm
            section={editingSection}
            onSave={handleSaveSection}
            onCancel={() => setSectionDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default CreateOrderPage;