import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  Tooltip,
  Checkbox,
  FormControlLabel,
  Avatar,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { setDesignApi } from '../../../services/api/setdesign';
import { MainLayout } from '../../../app/layout/MainLayout';

interface SetDesign {
  id: string;
  user_template: {
    id: string;
    template_id: string;
    measurements: Record<string, any>;
    user: {
      id: string;
      username: string;
      first_name: string;
      last_name: string;
    };
  };
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'needs_revision' | 'done';
  assigned_to: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  preview_file?: string;
  output_file?: string;
  thumbnail?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
  };
}

interface SetDesignFilters {
  search: string;
  status: string;
  assigned_to: string;
  template_id: string;
  page: number;
  pageSize: number;
}

const STATUS_COLORS = {
  pending: '#ffc107',
  in_progress: '#17a2b8',
  review: '#fd7e14',
  approved: '#28a745',
  needs_revision: '#dc3545',
  done: '#6c757d',
};

const STATUS_LABELS = {
  pending: 'در انتظار',
  in_progress: 'در حال انجام',
  review: 'بررسی',
  approved: 'تأیید شده',
  needs_revision: 'نیاز به اصلاح',
  done: 'انجام شده',
};

const SetDesignListPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [selectedSetDesigns, setSelectedSetDesigns] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSetDesign, setSelectedSetDesign] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filters state
  const [filters, setFilters] = useState<SetDesignFilters>({
    search: '',
    status: '',
    assigned_to: '',
    template_id: '',
    page: 1,
    pageSize: 20,
  });

  // Fetch set designs data
  const { data: setDesignsResponse, isLoading, error } = useQuery({
    queryKey: ['set-designs', { ...filters, page, page_size: pageSize }],
    queryFn: async () => {
      const response = await setDesignApi.getSetDesigns({
        status: filters.status || undefined,
        assigned_to: filters.assigned_to || undefined,
        template_id: filters.template_id || undefined,
        page,
        page_size: pageSize,
      });
      return response.data;
    },
  });

  const setDesigns = setDesignsResponse?.results || [];
  const totalCount = setDesignsResponse?.count || 0;

  // Delete set design mutation
  const deleteSetDesignMutation = useMutation({
    mutationFn: (setDesignId: string) => setDesignApi.deleteSetDesign(setDesignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
      setAnchorEl(null);
      setSelectedSetDesign(null);
    },
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ setDesignId, status, notes }: { setDesignId: string; status: string; notes?: string }) =>
      setDesignApi.updateSetDesign(setDesignId, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
    },
  });

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, setDesignId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedSetDesign(setDesignId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSetDesign(null);
  };

  const handleViewSetDesign = () => {
    if (selectedSetDesign) {
      navigate(`/sets/${selectedSetDesign}`);
    }
    handleMenuClose();
  };

  const handleEditSetDesign = () => {
    if (selectedSetDesign) {
      navigate(`/sets/${selectedSetDesign}/edit`);
    }
    handleMenuClose();
  };

  const handleDeleteSetDesign = () => {
    if (selectedSetDesign) {
      deleteSetDesignMutation.mutate(selectedSetDesign);
    }
  };

  const handleStatusChange = (setDesignId: string, newStatus: string) => {
    updateStatusMutation.mutate({ setDesignId, status: newStatus });
  };

  const handleSelectSetDesign = (setDesignId: string) => {
    setSelectedSetDesigns(prev =>
      prev.includes(setDesignId)
        ? prev.filter(id => id !== setDesignId)
        : [...prev, setDesignId]
    );
  };

  const handleSelectAll = () => {
    setSelectedSetDesigns(
      selectedSetDesigns.length === setDesigns.length
        ? []
        : setDesigns.map(setDesign => setDesign.id)
    );
  };

  const handleFilterChange = (key: keyof SetDesignFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      assigned_to: '',
      template_id: '',
      page: 1,
      pageSize: 20,
    });
    setPage(1);
  };

  const getStatusColor = (status: string) => {
    return STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#6c757d';
  };

  const getStatusLabel = (status: string) => {
    return STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  if (isLoading) {
    return (
      <MainLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Alert severity="error" sx={{ mb: 2 }}>
          خطا در بارگذاری ست‌بندی‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
        </Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
            مدیریت ست‌بندی‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/sets/create')}
          >
            ایجاد ست‌بندی جدید
          </Button>
        </Box>

        {/* Search and Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" mb={2}>
            <TextField
              placeholder="جستجو در ست‌بندی‌ها..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 300 }}
            />
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
            >
              فیلترها
            </Button>
            <Button
              variant="text"
              onClick={clearFilters}
            >
              پاک کردن فیلترها
            </Button>
          </Box>

          {/* Advanced Filters */}
          {showFilters && (
            <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="وضعیت"
                >
                  <MenuItem value="">همه وضعیت‌ها</MenuItem>
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <MenuItem key={key} value={key}>
                      {label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>اختصاص یافته به</InputLabel>
                <Select
                  value={filters.assigned_to}
                  onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
                  label="اختصاص یافته به"
                >
                  <MenuItem value="">همه کاربران</MenuItem>
                  {/* TODO: Add users list */}
                </Select>
              </FormControl>
            </Box>
          )}
        </Paper>

        {/* Set Designs Grid */}
        <Grid container spacing={3}>
          {setDesigns.map((setDesign: SetDesign) => (
            <Grid item xs={12} sm={6} md={4} key={setDesign.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ position: 'relative' }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={setDesign.thumbnail || setDesign.preview_file || '/placeholder-set.png'}
                    alt={`ست‌بندی ${setDesign.id}`}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      display: 'flex',
                      gap: 1,
                    }}
                  >
                    <Chip
                      label={getStatusLabel(setDesign.status)}
                      size="small"
                      sx={{
                        bgcolor: getStatusColor(setDesign.status),
                        color: 'white',
                      }}
                    />
                  </Box>
                  <Checkbox
                    checked={selectedSetDesigns.includes(setDesign.id)}
                    onChange={() => handleSelectSetDesign(setDesign.id)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      bgcolor: 'background.paper',
                    }}
                  />
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h3" noWrap>
                    ست‌بندی #{setDesign.id}
                  </Typography>
                  
                  {setDesign.order && (
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <AssignmentIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        سفارش #{setDesign.order.order_number}
                      </Typography>
                    </Box>
                  )}

                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {setDesign.user_template.user.first_name} {setDesign.user_template.user.last_name}
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <ScheduleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(setDesign.created_at)}
                    </Typography>
                  </Box>

                  {setDesign.notes && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {setDesign.notes}
                    </Typography>
                  )}

                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Avatar sx={{ width: 24, height: 24 }}>
                      {setDesign.assigned_to.first_name.charAt(0)}
                    </Avatar>
                    <Typography variant="caption" color="text.secondary">
                      {setDesign.assigned_to.first_name} {setDesign.assigned_to.last_name}
                    </Typography>
                  </Box>
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => navigate(`/sets/${setDesign.id}`)}
                  >
                    مشاهده
                  </Button>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => navigate(`/sets/${setDesign.id}/edit`)}
                  >
                    ویرایش
                  </Button>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, setDesign.id)}
                  >
                    <MoreIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Pagination */}
        {totalCount > pageSize && (
          <Box display="flex" justifyContent="center" mt={4}>
            <Pagination
              count={Math.ceil(totalCount / pageSize)}
              page={page}
              onChange={(_, newPage) => setPage(newPage)}
              color="primary"
            />
          </Box>
        )}

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewSetDesign}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={handleEditSetDesign}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem
            onClick={() => selectedSetDesign && handleStatusChange(selectedSetDesign, 'in_progress')}
          >
            شروع کار
          </MenuItem>
          <MenuItem
            onClick={() => selectedSetDesign && handleStatusChange(selectedSetDesign, 'review')}
          >
            ارسال برای بررسی
          </MenuItem>
          <MenuItem
            onClick={() => selectedSetDesign && handleStatusChange(selectedSetDesign, 'approved')}
          >
            تأیید
          </MenuItem>
          <MenuItem
            onClick={() => selectedSetDesign && handleStatusChange(selectedSetDesign, 'needs_revision')}
          >
            نیاز به اصلاح
          </MenuItem>
          <MenuItem onClick={handleDeleteSetDesign} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} />
            حذف
          </MenuItem>
        </Menu>
      </Box>
    </MainLayout>
  );
};

export default SetDesignListPage;
