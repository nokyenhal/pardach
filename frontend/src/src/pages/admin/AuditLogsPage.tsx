import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../../services/api/auth';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { MainLayout } from '../../app/layout/MainLayout';

const AuditLogsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [successFilter, setSuccessFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);

  // Fetch data
  const { data: logsData, isLoading, error, refetch } = useQuery({
    queryKey: ['audit-logs', page, search, userFilter, actionFilter, resourceFilter, successFilter, dateFrom, dateTo],
    queryFn: () => authApi.getAccessLogs({
      page,
      user: userFilter || undefined,
      action: actionFilter || undefined,
      resource_type: resourceFilter || undefined,
      success: successFilter ? successFilter === 'true' : undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    }),
  });

  const handleViewLog = (log: any) => {
    setSelectedLog(log);
    setLogDialogOpen(true);
  };

  const handleCloseLogDialog = () => {
    setLogDialogOpen(false);
    setSelectedLog(null);
  };

  const handleClearFilters = () => {
    setSearch('');
    setUserFilter('');
    setActionFilter('');
    setResourceFilter('');
    setSuccessFilter('');
    setDateFrom('');
    setDateTo('');
  };

  const logs = logsData?.data?.results || [];
  const totalPages = Math.ceil((logsData?.data?.count || 0) / 20);

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'success';
      case 'update':
        return 'warning';
      case 'delete':
        return 'error';
      case 'view':
        return 'info';
      default:
        return 'default';
    }
  };

  const getActionLabel = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'ایجاد';
      case 'update':
        return 'به‌روزرسانی';
      case 'delete':
        return 'حذف';
      case 'view':
        return 'مشاهده';
      case 'login':
        return 'ورود';
      case 'logout':
        return 'خروج';
      default:
        return action;
    }
  };

  const getResourceLabel = (resourceType: string) => {
    switch (resourceType.toLowerCase()) {
      case 'user':
        return 'کاربر';
      case 'order':
        return 'سفارش';
      case 'customer':
        return 'مشتری';
      case 'design':
        return 'طرح';
      case 'set':
        return 'ست';
      case 'size':
        return 'اندازه';
      case 'workshop':
        return 'کارگاه';
      default:
        return resourceType;
    }
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <MainLayout>
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" component="h1">
              گزارش‌های دسترسی
            </Typography>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => refetch()}
            >
              بروزرسانی
            </Button>
          </Box>

          {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    placeholder="جستجو..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>کاربر</InputLabel>
                    <Select
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                    >
                      <MenuItem value="">همه کاربران</MenuItem>
                      {/* Add user options here */}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>عملیات</InputLabel>
                    <Select
                      value={actionFilter}
                      onChange={(e) => setActionFilter(e.target.value)}
                    >
                      <MenuItem value="">همه عملیات</MenuItem>
                      <MenuItem value="create">ایجاد</MenuItem>
                      <MenuItem value="update">به‌روزرسانی</MenuItem>
                      <MenuItem value="delete">حذف</MenuItem>
                      <MenuItem value="view">مشاهده</MenuItem>
                      <MenuItem value="login">ورود</MenuItem>
                      <MenuItem value="logout">خروج</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>منبع</InputLabel>
                    <Select
                      value={resourceFilter}
                      onChange={(e) => setResourceFilter(e.target.value)}
                    >
                      <MenuItem value="">همه منابع</MenuItem>
                      <MenuItem value="user">کاربر</MenuItem>
                      <MenuItem value="order">سفارش</MenuItem>
                      <MenuItem value="customer">مشتری</MenuItem>
                      <MenuItem value="design">طرح</MenuItem>
                      <MenuItem value="set">ست</MenuItem>
                      <MenuItem value="size">اندازه</MenuItem>
                      <MenuItem value="workshop">کارگاه</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>وضعیت</InputLabel>
                    <Select
                      value={successFilter}
                      onChange={(e) => setSuccessFilter(e.target.value)}
                    >
                      <MenuItem value="">همه</MenuItem>
                      <MenuItem value="true">موفق</MenuItem>
                      <MenuItem value="false">ناموفق</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={1}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterIcon />}
                    onClick={handleClearFilters}
                    fullWidth
                  >
                    پاک
                  </Button>
                </Grid>
              </Grid>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="از تاریخ"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="تا تاریخ"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Logs Table */}
          <Card>
            <CardContent>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : error ? (
              <Alert severity="error">خطا در بارگذاری گزارش‌ها</Alert>
              ) : (
                <>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>کاربر</TableCell>
                          <TableCell>عملیات</TableCell>
                          <TableCell>منبع</TableCell>
                          <TableCell>IP</TableCell>
                          <TableCell>وضعیت</TableCell>
                          <TableCell>تاریخ</TableCell>
                          <TableCell>عملیات</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {logs.map((log: any) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight="medium">
                                {log.user || 'نامشخص'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={getActionLabel(log.action)}
                                color={getActionColor(log.action) as any}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body2">
                                  {getResourceLabel(log.resource_type)}
                                </Typography>
                                {log.resource_id && (
                                  <Typography variant="caption" color="text.secondary">
                                    ID: {log.resource_id}
                                  </Typography>
                                )}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontFamily="monospace">
                                {log.ip_address || 'نامشخص'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={log.success ? 'موفق' : 'ناموفق'}
                                color={log.success ? 'success' : 'error'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {new Date(log.created_at).toLocaleString('fa-IR')}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <IconButton
                                onClick={() => handleViewLog(log)}
                                size="small"
                              >
                                <ViewIcon />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {totalPages > 1 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                      <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(_, newPage) => setPage(newPage)}
                        color="primary"
                      />
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Log Detail Dialog */}
          <Dialog open={logDialogOpen} onClose={handleCloseLogDialog} maxWidth="md" fullWidth>
            <DialogTitle>جزئیات گزارش دسترسی</DialogTitle>
            <DialogContent>
              {selectedLog && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      کاربر:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {selectedLog.user || 'نامشخص'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      عملیات:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {getActionLabel(selectedLog.action)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      نوع منبع:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {getResourceLabel(selectedLog.resource_type)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      شناسه منبع:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {selectedLog.resource_id || 'نامشخص'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      آدرس IP:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }} fontFamily="monospace">
                      {selectedLog.ip_address || 'نامشخص'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      User Agent:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }} fontFamily="monospace">
                      {selectedLog.user_agent || 'نامشخص'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      وضعیت:
                    </Typography>
                    <Chip
                      label={selectedLog.success ? 'موفق' : 'ناموفق'}
                      color={selectedLog.success ? 'success' : 'error'}
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      تاریخ و زمان:
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {new Date(selectedLog.created_at).toLocaleString('fa-IR')}
                    </Typography>
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseLogDialog}>بستن</Button>
            </DialogActions>
          </Dialog>
        </Box>
      </MainLayout>
    </ProtectedRoute>
  );
};

export default AuditLogsPage;
