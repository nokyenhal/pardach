import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Send as SendIcon,
  Schedule as ScheduleIcon,
  Cancel as CancelIcon,
  ContentCopy as DuplicateIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Notifications as PushIcon,
  Chat as InAppIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Campaign as CampaignIcon,
  Article as TemplateIcon,
} from '@mui/icons-material';
import { useCommunications, useCreateCommunication, useSendCommunication, useCancelCommunication, useDuplicateCommunication } from '../hooks/useCommunication';
import { useCommunicationStats } from '../hooks/useCommunication';
import { Communication, CreateCommunicationRequest } from '../shared/types/communication.types';
import { format } from 'date-fns';
import { faIR } from 'date-fns/locale';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`communication-tabpanel-${index}`}
      aria-labelledby={`communication-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const CommunicationPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [communicationDialogOpen, setCommunicationDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCommunication, setSelectedCommunication] = useState<Communication | null>(null);
  const [filters, setFilters] = useState({
    communication_type: '',
    status: '',
    date_from: '',
    date_to: '',
    search: '',
  });

  // Data fetching
  const { data: communicationsData, isLoading: communicationsLoading, error: communicationsError } = useCommunications(filters);
  const { data: statsResponse, isLoading: statsLoading, error: statsError } = useCommunicationStats();

  // Mutations
  const createCommunicationMutation = useCreateCommunication();
  const sendCommunicationMutation = useSendCommunication();
  const cancelCommunicationMutation = useCancelCommunication();
  const duplicateCommunicationMutation = useDuplicateCommunication();

  const communications = communicationsData?.data?.results || [];
  const stats = statsResponse?.data as any;

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, communication: Communication) => {
    setMenuAnchorEl(event.currentTarget);
    setSelectedCommunication(communication);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedCommunication(null);
  };

  const handleCreateCommunication = (data: CreateCommunicationRequest) => {
    createCommunicationMutation.mutate(data);
    setCommunicationDialogOpen(false);
  };

  const handleSendCommunication = (id: string) => {
    sendCommunicationMutation.mutate(id);
    handleMenuClose();
  };

  const handleCancelCommunication = (id: string) => {
    cancelCommunicationMutation.mutate(id);
    handleMenuClose();
  };

  const handleDuplicateCommunication = (id: string) => {
    duplicateCommunicationMutation.mutate(id);
    handleMenuClose();
  };

  const getCommunicationTypeIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <EmailIcon />;
      case 'sms':
        return <SmsIcon />;
      case 'push':
        return <PushIcon />;
      case 'in_app':
        return <InAppIcon />;
      default:
        return <EmailIcon />;
    }
  };

  const getCommunicationTypeLabel = (type: string) => {
    switch (type) {
      case 'email':
        return 'ایمیل';
      case 'sms':
        return 'پیامک';
      case 'push':
        return 'اعلان';
      case 'in_app':
        return 'درون برنامه';
      default:
        return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'default';
      case 'scheduled':
        return 'info';
      case 'sending':
        return 'warning';
      case 'sent':
        return 'success';
      case 'failed':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft':
        return 'پیش‌نویس';
      case 'scheduled':
        return 'زمان‌بندی شده';
      case 'sending':
        return 'در حال ارسال';
      case 'sent':
        return 'ارسال شده';
      case 'failed':
        return 'ناموفق';
      case 'cancelled':
        return 'لغو شده';
      default:
        return status;
    }
  };

  const getRecipientTypeLabel = (type: string) => {
    switch (type) {
      case 'user':
        return 'کاربر';
      case 'group':
        return 'گروه';
      case 'all':
        return 'همه';
      default:
        return type;
    }
  };

  if (communicationsLoading || statsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (communicationsError || statsError) {
    return (
      <Alert severity="error">
        خطا در بارگذاری داده‌ها. لطفاً دوباره تلاش کنید.
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            ارتباطات
          </Typography>
          <Typography variant="body2" color="text.secondary">
            مدیریت پیام‌ها، قالب‌ها و کمپین‌ها
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCommunicationDialogOpen(true)}
          >
            پیام جدید
          </Button>
          <Button
            variant="outlined"
            startIcon={<TemplateIcon />}
            onClick={() => setTemplateDialogOpen(true)}
          >
            قالب جدید
          </Button>
          <Button
            variant="outlined"
            startIcon={<CampaignIcon />}
            onClick={() => setCampaignDialogOpen(true)}
          >
            کمپین جدید
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <EmailIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.total_communications || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل پیام‌ها
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <SendIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.sent_communications || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    ارسال شده
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <ScheduleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.scheduled_communications || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    زمان‌بندی شده
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {stats?.delivery_rate ? `${(stats.delivery_rate * 100).toFixed(1)}%` : '0%'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    نرخ تحویل
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>نوع پیام</InputLabel>
                <Select
                  value={filters.communication_type}
                  onChange={(e) => setFilters({ ...filters, communication_type: e.target.value })}
                  label="نوع پیام"
                >
                  <MenuItem value="">همه</MenuItem>
                  <MenuItem value="email">ایمیل</MenuItem>
                  <MenuItem value="sms">پیامک</MenuItem>
                  <MenuItem value="push">اعلان</MenuItem>
                  <MenuItem value="in_app">درون برنامه</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  label="وضعیت"
                >
                  <MenuItem value="">همه</MenuItem>
                  <MenuItem value="draft">پیش‌نویس</MenuItem>
                  <MenuItem value="scheduled">زمان‌بندی شده</MenuItem>
                  <MenuItem value="sending">در حال ارسال</MenuItem>
                  <MenuItem value="sent">ارسال شده</MenuItem>
                  <MenuItem value="failed">ناموفق</MenuItem>
                  <MenuItem value="cancelled">لغو شده</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="جستجو"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  onClick={() => setFilters({
                    communication_type: '',
                    status: '',
                    date_from: '',
                    date_to: '',
                    search: '',
                  })}
                >
                  پاک کردن
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={selectedTab} onChange={handleTabChange}>
          <Tab label="پیام‌ها" />
          <Tab label="قالب‌ها" />
          <Tab label="کمپین‌ها" />
          <Tab label="آمار" />
        </Tabs>
      </Box>

      {/* Communications Tab */}
      <TabPanel value={selectedTab} index={0}>
        <Grid container spacing={3}>
          {communications.map((communication) => (
            <Grid item xs={12} md={6} lg={4} key={communication.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {getCommunicationTypeIcon(communication.communication_type)}
                      <Typography variant="h6" sx={{ ml: 1 }}>
                        {communication.subject}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, communication)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {communication.content.substring(0, 100)}...
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip
                      label={getCommunicationTypeLabel(communication.communication_type)}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      label={getStatusLabel(communication.status)}
                      size="small"
                      color={getStatusColor(communication.status) as any}
                    />
                    <Chip
                      label={getRecipientTypeLabel(communication.recipient_type)}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      {format(new Date(communication.created_at), 'dd MMM yyyy', { locale: faIR })}
                    </Typography>
                    <Badge badgeContent={communication.recipients_count} color="primary">
                      <PeopleIcon />
                    </Badge>
                  </Box>
                </CardContent>
                
                <CardActions>
                  {communication.status === 'draft' && (
                    <Button
                      size="small"
                      startIcon={<SendIcon />}
                      onClick={() => handleSendCommunication(communication.id)}
                      disabled={sendCommunicationMutation.isPending}
                    >
                      ارسال
                    </Button>
                  )}
                  {communication.status === 'scheduled' && (
                    <Button
                      size="small"
                      startIcon={<CancelIcon />}
                      onClick={() => handleCancelCommunication(communication.id)}
                      disabled={cancelCommunicationMutation.isPending}
                    >
                      لغو
                    </Button>
                  )}
                  <Button
                    size="small"
                    startIcon={<DuplicateIcon />}
                    onClick={() => handleDuplicateCommunication(communication.id)}
                    disabled={duplicateCommunicationMutation.isPending}
                  >
                    کپی
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Templates Tab */}
      <TabPanel value={selectedTab} index={1}>
        <Typography variant="h6" gutterBottom>
          قالب‌های پیام
        </Typography>
        <Typography variant="body2" color="text.secondary">
          مدیریت قالب‌های پیام برای استفاده مجدد
        </Typography>
      </TabPanel>

      {/* Campaigns Tab */}
      <TabPanel value={selectedTab} index={2}>
        <Typography variant="h6" gutterBottom>
          کمپین‌های بازاریابی
        </Typography>
        <Typography variant="body2" color="text.secondary">
          مدیریت کمپین‌های بازاریابی و پیام‌های گروهی
        </Typography>
      </TabPanel>

      {/* Analytics Tab */}
      <TabPanel value={selectedTab} index={3}>
        <Typography variant="h6" gutterBottom>
          آمار و گزارش‌ها
        </Typography>
        <Typography variant="body2" color="text.secondary">
          تحلیل عملکرد پیام‌ها و کمپین‌ها
        </Typography>
      </TabPanel>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedCommunication && handleSendCommunication(selectedCommunication.id)}>
          <SendIcon sx={{ mr: 1 }} />
          ارسال
        </MenuItem>
        <MenuItem onClick={() => selectedCommunication && handleCancelCommunication(selectedCommunication.id)}>
          <CancelIcon sx={{ mr: 1 }} />
          لغو
        </MenuItem>
        <MenuItem onClick={() => selectedCommunication && handleDuplicateCommunication(selectedCommunication.id)}>
          <DuplicateIcon sx={{ mr: 1 }} />
          کپی
        </MenuItem>
      </Menu>

      {/* Communication Dialog */}
      <Dialog
        open={communicationDialogOpen}
        onClose={() => setCommunicationDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>ایجاد پیام جدید</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            فرم ایجاد پیام جدید در اینجا قرار خواهد گرفت
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommunicationDialogOpen(false)}>
            لغو
          </Button>
          <Button variant="contained">
            ایجاد
          </Button>
        </DialogActions>
      </Dialog>

      {/* Template Dialog */}
      <Dialog
        open={templateDialogOpen}
        onClose={() => setTemplateDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>ایجاد قالب جدید</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            فرم ایجاد قالب جدید در اینجا قرار خواهد گرفت
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplateDialogOpen(false)}>
            لغو
          </Button>
          <Button variant="contained">
            ایجاد
          </Button>
        </DialogActions>
      </Dialog>

      {/* Campaign Dialog */}
      <Dialog
        open={campaignDialogOpen}
        onClose={() => setCampaignDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>ایجاد کمپین جدید</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            فرم ایجاد کمپین جدید در اینجا قرار خواهد گرفت
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCampaignDialogOpen(false)}>
            لغو
          </Button>
          <Button variant="contained">
            ایجاد
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationPage;
