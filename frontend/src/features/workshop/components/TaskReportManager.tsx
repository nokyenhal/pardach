import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Alert,
  Box,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assessment as AssessmentIcon,
  TextFields as TextFieldsIcon,
  Numbers as NumbersIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TaskReport } from '../../../shared/types/workshop.types';
import { useToast } from '../../../hooks/useToast';

interface TaskReportManagerProps {
  open: boolean;
  onClose: () => void;
  taskId: string;
  reports: TaskReport[];
  onCreateReport: (data: {
    report_type: string;
    title: string;
    content: string;
    metrics?: Record<string, any>;
  }) => Promise<void>;
  onUpdateReport: (reportId: string, data: Partial<TaskReport>) => Promise<void>;
  onDeleteReport: (reportId: string) => Promise<void>;
  isLoading?: boolean;
}

const REPORT_TYPES = [
  { value: 'text', label: 'متنی', icon: <TextFieldsIcon /> },
  { value: 'numeric', label: 'عددی', icon: <NumbersIcon /> },
  { value: 'mixed', label: 'ترکیبی', icon: <CategoryIcon /> },
];

const schema = yup.object({
  report_type: yup.string().required('نوع گزارش الزامی است'),
  title: yup.string().required('عنوان گزارش الزامی است'),
  content: yup.string().required('محتوای گزارش الزامی است'),
  metrics: yup.object().optional(),
});

export const TaskReportManager: React.FC<TaskReportManagerProps> = ({
  open,
  onClose,
  taskId,
  reports,
  onCreateReport,
  onUpdateReport,
  onDeleteReport,
  isLoading = false,
}) => {
  const toast = useToast();
  const [editingReport, setEditingReport] = useState<TaskReport | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      report_type: 'text',
      title: '',
      content: '',
      metrics: {},
    },
  });

  const reportType = watch('report_type');

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingReport) {
        await onUpdateReport(editingReport.id, data);
        toast.success('گزارش با موفقیت ویرایش شد');
      } else {
        await onCreateReport(data);
        toast.success('گزارش با موفقیت ایجاد شد');
      }
      reset();
      setEditingReport(null);
      setShowCreateForm(false);
    } catch (error) {
      toast.error('خطا در ذخیره گزارش');
    }
  };

  const handleEditReport = (report: TaskReport) => {
    setEditingReport(report);
    reset({
      report_type: report.report_type,
      title: report.title,
      content: report.content || report.description,
      metrics: report.metrics || {},
    });
    setShowCreateForm(true);
  };

  const handleDeleteReport = async (reportId: string) => {
    try {
      await onDeleteReport(reportId);
      toast.success('گزارش حذف شد');
    } catch (error) {
      toast.error('خطا در حذف گزارش');
    }
  };

  const handleCancel = () => {
    reset();
    setEditingReport(null);
    setShowCreateForm(false);
  };

  const getReportTypeLabel = (reportType: string) => {
    const type = REPORT_TYPES.find(t => t.value === reportType);
    return type ? type.label : reportType;
  };

  const getReportTypeIcon = (reportType: string) => {
    const type = REPORT_TYPES.find(t => t.value === reportType);
    return type ? type.icon : <AssessmentIcon />;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>مدیریت گزارش‌های تسک</DialogTitle>
      
      <DialogContent>
        {/* Create/Edit Form */}
        {showCreateForm && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {editingReport ? 'ویرایش گزارش' : 'ایجاد گزارش جدید'}
            </Typography>
            
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="report_type"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth error={!!errors.report_type}>
                        <InputLabel>نوع گزارش</InputLabel>
                        <Select {...field} label="نوع گزارش">
                          {REPORT_TYPES.map((type) => (
                            <MenuItem key={type.value} value={type.value}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {type.icon}
                                {type.label}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                  {errors.report_type && (
                    <Typography color="error" variant="caption">
                      {errors.report_type.message}
                    </Typography>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="عنوان گزارش"
                        error={!!errors.title}
                        helperText={errors.title?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Controller
                    name="content"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={4}
                        label="محتوای گزارش"
                        error={!!errors.content}
                        helperText={errors.content?.message}
                      />
                    )}
                  />
                </Grid>

                {reportType === 'numeric' || reportType === 'mixed' ? (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      متریک‌ها (JSON)
                    </Typography>
                    <Controller
                      name="metrics"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          multiline
                          rows={3}
                          placeholder='{"quality_score": 95, "completion_time": 120, "defects": 0}'
                          value={JSON.stringify(field.value, null, 2)}
                          onChange={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value);
                              field.onChange(parsed);
                            } catch {
                              // Invalid JSON, keep the text value
                            }
                          }}
                        />
                      )}
                    />
                  </Grid>
                ) : null}

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isLoading}
                      startIcon={<AddIcon />}
                    >
                      {editingReport ? 'ویرایش گزارش' : 'ایجاد گزارش'}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleCancel}
                      disabled={isLoading}
                    >
                      انصراف
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Box>
        )}

        {/* Reports List */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              گزارش‌های موجود ({reports.length})
            </Typography>
            {!showCreateForm && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowCreateForm(true)}
              >
                گزارش جدید
              </Button>
            )}
          </Box>
          
          {reports.length === 0 ? (
            <Alert severity="info">
              هیچ گزارشی برای این تسک ایجاد نشده است.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {reports.map((report) => (
                <Grid item xs={12} md={6} key={report.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getReportTypeIcon(report.report_type)}
                          <Typography variant="h6">
                            {report.title}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleEditReport(report)}
                            title="ویرایش"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteReport(report.id)}
                            title="حذف"
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                      
                      <Chip
                        label={getReportTypeLabel(report.report_type)}
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {report.content || report.description}
                      </Typography>
                      
                      {report.metrics && Object.keys(report.metrics).length > 0 && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>
                            متریک‌ها:
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {Object.entries(report.metrics).map(([key, value]) => (
                              <Chip
                                key={key}
                                label={`${key}: ${value}`}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Box>
                      )}
                      
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                        ایجاد شده توسط: {report.created_by_name || `${report.reported_by?.first_name} ${report.reported_by?.last_name}`} - {new Date(report.created_at).toLocaleDateString('fa-IR')}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          بستن
        </Button>
      </DialogActions>
    </Dialog>
  );
};
