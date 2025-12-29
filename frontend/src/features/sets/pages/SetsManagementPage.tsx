import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Avatar,
  Tooltip,
  Badge,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Checkbox,
  Menu,
  MenuItem as MenuItemComponent,
  Pagination,
  InputAdornment,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  MoreVert as MoreVertIcon,
  Assignment as AssignmentIcon,
  FileUpload as FileUploadIcon,
  Download as DownloadIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  RateReview as ReviewIcon,
  Done as DoneIcon,
  Warning as WarningIcon,
  History as HistoryIcon,
  AttachFile as AttachFileIcon,
  Share as ShareIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { setsApi, SetDesign, SetDesignRevision, SetDesignFileBundle, SetAssignment } from '../../../services/api/sets';

const SetsManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSets, setSelectedSets] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSet, setSelectedSet] = useState<SetDesign | null>(null);
  
  // Dialog states
  const [setDialogOpen, setSetDialogOpen] = useState(false);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<SetDesign | null>(null);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | 'view'>('create');

  const queryClient = useQueryClient();

  // Fetch data
  const { data: setsData, isLoading: setsLoading, error: setsError } = useQuery({
    queryKey: ['set-designs', { search: searchTerm, status: statusFilter, assignee: assigneeFilter, page, pageSize, ordering: sortBy }],
    queryFn: () => setsApi.getAll({ 
      search: searchTerm, 
      status: statusFilter,
      assignee: assigneeFilter,
      page,
      page_size: pageSize,
      ordering: sortBy === 'newest' ? '-created_at' : sortBy === 'oldest' ? 'created_at' : sortBy
    }),
  });

  const { data: stats } = useQuery({
    queryKey: ['set-designs-stats'],
    queryFn: setsApi.getStats,
  });

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => setsApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
    },
  });

  const deleteSetMutation = useMutation({
    mutationFn: setsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
    },
  });

  const bulkUpdateStatusMutation = useMutation({
    mutationFn: ({ setDesignIds, status }: { setDesignIds: string[]; status: string }) => 
      setsApi.bulkUpdateStatus(setDesignIds, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
      setSelectedSets([]);
    },
  });

  const bulkAssignMutation = useMutation({
    mutationFn: ({ setDesignIds, assigneeId }: { setDesignIds: string[]; assigneeId: string }) => 
      setsApi.bulkAssign(setDesignIds, assigneeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['set-designs'] });
      setSelectedSets([]);
    },
  });

  const sets = setsData?.results || [];
  const totalCount = setsData?.count || 0;

  // Handlers
  const handleCreateSet = () => {
    setEditingSet(null);
    setDialogMode('create');
    setSetDialogOpen(true);
  };

  const handleEditSet = (set: SetDesign) => {
    setEditingSet(set);
    setDialogMode('edit');
    setSetDialogOpen(true);
  };

  const handleViewSet = (set: SetDesign) => {
    setEditingSet(set);
    setDialogMode('view');
    setSetDialogOpen(true);
  };

  const handleDeleteSet = (setId: string) => {
    if (window.confirm('آیا از حذف این ست‌بندی اطمینان دارید؟')) {
      deleteSetMutation.mutate(setId);
    }
  };

  const handleStatusChange = (setId: string, newStatus: string) => {
    updateStatusMutation.mutate({ id: setId, status: newStatus });
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, set: SetDesign) => {
    setAnchorEl(event.currentTarget);
    setSelectedSet(set);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSet(null);
  };

  const handleSelectSet = (setId: string) => {
    setSelectedSets(prev => 
      prev.includes(setId) 
        ? prev.filter(id => id !== setId)
        : [...prev, setId]
    );
  };

  const handleSelectAll = () => {
    if (selectedSets.length === sets.length) {
      setSelectedSets([]);
    } else {
      setSelectedSets(sets.map(s => s.id));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'default';
      case 'in_progress': return 'info';
      case 'review': return 'warning';
      case 'approved': return 'success';
      case 'done': return 'primary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <PendingIcon />;
      case 'in_progress': return <AssignmentIcon />;
      case 'review': return <ReviewIcon />;
      case 'approved': return <CheckCircleIcon />;
      case 'done': return <DoneIcon />;
      default: return <WarningIcon />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'در انتظار';
      case 'in_progress': return 'در حال انجام';
      case 'review': return 'بررسی';
      case 'approved': return 'تأیید شده';
      case 'done': return 'تکمیل شده';
      default: return status;
    }
  };

  if (setsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (setsError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        خطا در بارگذاری ست‌بندی‌ها: {setsError instanceof Error ? setsError.message : 'خطای ناشناخته'}
      </Alert>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AssignmentIcon color="primary" />
            مدیریت ست‌بندی‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateSet}
          >
            ست‌بندی جدید
          </Button>
        </Box>
      </Paper>

      {/* Statistics */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main" fontWeight="bold">
                  {stats.total || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  کل ست‌بندی‌ها
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main" fontWeight="bold">
                  {stats.in_progress || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  در حال انجام
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  {stats.review || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  در انتظار بررسی
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  {stats.completed || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  تکمیل شده
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Search and Filters */}
      <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="جستجو در ست‌بندی‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>وضعیت</InputLabel>
              <Select
                value={statusFilter}
                label="وضعیت"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">همه وضعیت‌ها</MenuItem>
                <MenuItem value="pending">در انتظار</MenuItem>
                <MenuItem value="in_progress">در حال انجام</MenuItem>
                <MenuItem value="review">بررسی</MenuItem>
                <MenuItem value="approved">تأیید شده</MenuItem>
                <MenuItem value="done">تکمیل شده</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>مسئول</InputLabel>
              <Select
                value={assigneeFilter}
                label="مسئول"
                onChange={(e) => setAssigneeFilter(e.target.value)}
              >
                <MenuItem value="">همه مسئولان</MenuItem>
                {/* Add assignee options here */}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Stack direction="row" spacing={1}>
              <Button
                variant={showFilters ? "contained" : "outlined"}
                startIcon={<FilterIcon />}
                onClick={() => setShowFilters(!showFilters)}
                size="small"
              >
                فیلترها
              </Button>
              <Button
                variant="outlined"
                startIcon={<SortIcon />}
                onClick={() => setSortBy(sortBy === 'newest' ? 'oldest' : 'newest')}
                size="small"
              >
                {sortBy === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}
              </Button>
            </Stack>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        {showFilters && (
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>تعداد در صفحه</InputLabel>
                  <Select
                    value={pageSize}
                    label="تعداد در صفحه"
                    onChange={(e) => setPageSize(e.target.value as number)}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={20}>20</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        )}
      </Paper>

      {/* Bulk Actions */}
      {selectedSets.length > 0 && (
        <Paper elevation={1} sx={{ p: 2, mb: 3, bgcolor: 'primary.50' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body1">
              {selectedSets.length} ست‌بندی انتخاب شده
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                onClick={() => bulkUpdateStatusMutation.mutate({ setDesignIds: selectedSets, status: 'in_progress' })}
                disabled={bulkUpdateStatusMutation.isPending}
              >
                شروع کار
              </Button>
              <Button
                size="small"
                onClick={() => bulkUpdateStatusMutation.mutate({ setDesignIds: selectedSets, status: 'review' })}
                disabled={bulkUpdateStatusMutation.isPending}
              >
                ارسال برای بررسی
              </Button>
              <Button
                size="small"
                onClick={() => bulkUpdateStatusMutation.mutate({ setDesignIds: selectedSets, status: 'done' })}
                disabled={bulkUpdateStatusMutation.isPending}
              >
                تکمیل
              </Button>
            </Stack>
          </Box>
        </Paper>
      )}

      {/* Sets Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedSets.length === sets.length && sets.length > 0}
                      indeterminate={selectedSets.length > 0 && selectedSets.length < sets.length}
                      onChange={handleSelectAll}
                    />
                  }
                  label=""
                />
              </TableCell>
              <TableCell>ست‌بندی</TableCell>
              <TableCell>قالب کاربر</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>مسئول</TableCell>
              <TableCell>تاریخ ایجاد</TableCell>
              <TableCell>فایل‌ها</TableCell>
              <TableCell>عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sets.map((set) => (
              <TableRow key={set.id} hover>
                <TableCell padding="checkbox">
                  <Switch
                    checked={selectedSets.includes(set.id)}
                    onChange={() => handleSelectSet(set.id)}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                      {set.user_template_detail?.name?.charAt(0) || '?'}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        ست‌بندی #{set.id.slice(-6)}
                      </Typography>
                      {set.notes && (
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {set.notes}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {set.user_template_detail?.name || 'نامشخص'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {set.user_template_detail?.customer_name || 'مشتری نامشخص'}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(set.status)}
                    label={getStatusLabel(set.status)}
                    color={getStatusColor(set.status) as any}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  {set.assignment?.assignee_detail ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'secondary.main' }}>
                        {set.assignment.assignee_detail.first_name?.charAt(0) || '?'}
                      </Avatar>
                      <Typography variant="body2">
                        {set.assignment.assignee_detail.first_name} {set.assignment.assignee_detail.last_name}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      بدون مسئول
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(set.created_at).toLocaleDateString('fa-IR')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(set.created_at).toLocaleTimeString('fa-IR')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    {set.output_file && (
                      <Tooltip title="فایل خروجی">
                        <IconButton size="small">
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    {set.preview_image && (
                      <Tooltip title="پیش‌نمایش">
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    {set.bundles && set.bundles.length > 0 && (
                      <Tooltip title={`${set.bundles.length} فایل`}>
                        <Badge badgeContent={set.bundles.length} color="primary">
                          <AttachFileIcon />
                        </Badge>
                      </Tooltip>
                    )}
                  </Stack>
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, set)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalCount > pageSize && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={Math.ceil(totalCount / pageSize)}
            page={page}
            onChange={(event, value) => setPage(value)}
            color="primary"
            showFirstButton
            showLastButton
          />
        </Box>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItemComponent onClick={() => { handleViewSet(selectedSet!); handleMenuClose(); }}>
          <ViewIcon sx={{ mr: 1 }} />
          مشاهده
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { handleEditSet(selectedSet!); handleMenuClose(); }}>
          <EditIcon sx={{ mr: 1 }} />
          ویرایش
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { setAssignmentDialogOpen(true); handleMenuClose(); }}>
          <AssignmentIcon sx={{ mr: 1 }} />
          تخصیص مسئول
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { setFileDialogOpen(true); handleMenuClose(); }}>
          <FileUploadIcon sx={{ mr: 1 }} />
          آپلود فایل
        </MenuItemComponent>
        <Divider />
        <MenuItemComponent 
          onClick={() => { handleDeleteSet(selectedSet!.id); handleMenuClose(); }}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          حذف
        </MenuItemComponent>
      </Menu>

      {/* Dialogs */}
      <SetDialog
        open={setDialogOpen}
        onClose={() => setSetDialogOpen(false)}
        mode={dialogMode}
        set={editingSet}
      />

      <AssignmentDialog
        open={assignmentDialogOpen}
        onClose={() => setAssignmentDialogOpen(false)}
        set={selectedSet}
      />

      <FileDialog
        open={fileDialogOpen}
        onClose={() => setFileDialogOpen(false)}
        set={selectedSet}
      />
    </Box>
  );
};

// Dialog Components (simplified for brevity)
const SetDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  set: SetDesign | null;
}> = ({ open, onClose, mode, set }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'ست‌بندی جدید' : mode === 'edit' ? 'ویرایش ست‌بندی' : 'مشاهده ست‌بندی'}
      </DialogTitle>
      <DialogContent>
        <Typography>فرم ست‌بندی</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>بستن</Button>
        {mode !== 'view' && (
          <Button variant="contained">
            {mode === 'create' ? 'ایجاد' : 'ذخیره'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const AssignmentDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  set: SetDesign | null;
}> = ({ open, onClose, set }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>تخصیص مسئول</DialogTitle>
      <DialogContent>
        <Typography>فرم تخصیص مسئول</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>انصراف</Button>
        <Button variant="contained">تخصیص</Button>
      </DialogActions>
    </Dialog>
  );
};

const FileDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  set: SetDesign | null;
}> = ({ open, onClose, set }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>آپلود فایل</DialogTitle>
      <DialogContent>
        <Typography>فرم آپلود فایل</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>انصراف</Button>
        <Button variant="contained">آپلود</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SetsManagementPage;
