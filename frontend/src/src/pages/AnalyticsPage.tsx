import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { MainLayout } from '../app/layout/MainLayout';
import { 
  useAnalyticsStats,
  useMetrics,
  useDashboards,
  useAlerts,
  useEvents,
  useSessions,
  useTrackEvent,
  useCreateMetric,
  useCreateDashboard,
  useCreateAlert,
} from '../hooks/useAnalytics';
// فرم‌ها و کارت‌های مرتبط در این پروژه موجود نیستند و موقتاً حذف شده‌اند

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AnalyticsPage = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [metricDialogOpen, setMetricDialogOpen] = useState(false);
  const [dashboardDialogOpen, setDashboardDialogOpen] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);

  // Fetch data
  const { data: stats, isLoading: statsLoading } = useAnalyticsStats();
  const { data: metricsData, isLoading: metricsLoading } = useMetrics({
    search: searchTerm,
  });
  const { data: dashboardsData, isLoading: dashboardsLoading } = useDashboards({
    search: searchTerm,
  });
  const { data: alertsData, isLoading: alertsLoading } = useAlerts({
    search: searchTerm,
  });
  const { data: eventsData, isLoading: eventsLoading } = useEvents({
    search: searchTerm,
  });
  const { data: sessionsData, isLoading: sessionsLoading } = useSessions({
    search: searchTerm,
  });

  const metrics = metricsData?.data?.results || [];
  const dashboards = dashboardsData?.data?.results || [];
  const alerts = alertsData?.data?.results || [];
  const events = eventsData?.data?.results || [];
  const sessions = sessionsData?.data?.results || [];

  // Mutations
  const createMetricMutation = useCreateMetric();
  const createDashboardMutation = useCreateDashboard();
  const createAlertMutation = useCreateAlert();
  const trackEventMutation = useTrackEvent();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleCreateMetric = (data: any) => {
    createMetricMutation.mutate(data);
    setMetricDialogOpen(false);
  };

  const handleCreateDashboard = (data: any) => {
    createDashboardMutation.mutate(data);
    setDashboardDialogOpen(false);
  };

  const handleCreateAlert = (data: any) => {
    createAlertMutation.mutate(data);
    setAlertDialogOpen(false);
  };

  const handleTrackEvent = (eventType: string, properties?: Record<string, any>) => {
    trackEventMutation.mutate({
      event_type: eventType,
      properties,
    });
  };

  // Sample chart data
  const sampleChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Page Views',
        data: [12, 19, 3, 5, 2, 3],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Users',
        data: [2, 3, 20, 5, 1, 4],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Analytics Overview',
      },
    },
  };

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            Analytics
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setMetricDialogOpen(true)}
            >
              Metric جدید
            </Button>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setDashboardDialogOpen(true)}
            >
              Dashboard جدید
            </Button>
          </Box>
        </Box>

        {/* Statistics Cards */}
        {statsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : stats ? (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
        <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography color="textSecondary" gutterBottom variant="h6">
                        Total Metrics
                      </Typography>
                      <Typography variant="h4">
                        {stats?.data?.total_metrics || 0}
                      </Typography>
                    </Box>
                    <CheckCircleIcon color="primary" sx={{ fontSize: 40 }} />
                  </Box>
        </CardContent>
      </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
            <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography color="textSecondary" gutterBottom variant="h6">
                        Dashboards
                      </Typography>
                      <Typography variant="h4">
                        {stats?.data?.total_dashboards || 0}
                      </Typography>
                    </Box>
                    <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
                  </Box>
              </CardContent>
            </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
            <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography color="textSecondary" gutterBottom variant="h6">
                        Active Alerts
                      </Typography>
                      <Typography variant="h4">
                        {stats?.data?.active_alerts || 0}
                      </Typography>
                    </Box>
                    <WarningIcon color="warning" sx={{ fontSize: 40 }} />
                  </Box>
              </CardContent>
            </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
            <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography color="textSecondary" gutterBottom variant="h6">
                        Total Events
                      </Typography>
                      <Typography variant="h4">
                        {stats?.data?.total_events || 0}
                      </Typography>
                    </Box>
                    <ScheduleIcon color="info" sx={{ fontSize: 40 }} />
                  </Box>
              </CardContent>
            </Card>
            </Grid>
          </Grid>
        ) : null}

        {/* Search and Filter */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در Analytics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
            >
              فیلتر
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => window.location.reload()}
            >
              بروزرسانی
            </Button>
          </Box>
        </Paper>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            variant="fullWidth"
          >
            <Tab label="Overview" />
            <Tab label="Metrics" />
            <Tab label="Dashboards" />
            <Tab label="Alerts" />
            <Tab label="Events" />
            <Tab label="Sessions" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        {selectedTab === 0 && (
          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card>
            <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Analytics Overview
                    </Typography>
                    <Line data={sampleChartData} options={chartOptions} />
            </CardContent>
          </Card>
              </Grid>
              <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Top Metrics
                    </Typography>
                    {stats?.data?.top_metrics?.map((metric, index) => (
                      <Box key={index} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">{metric.metric}</Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {metric.value}
                          </Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={(metric.value / Math.max(...(stats?.data?.top_metrics || []).map(m => m.value))) * 100} 
                        />
                      </Box>
                    ))}
              </CardContent>
            </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {selectedTab === 1 && (
          <Grid container spacing={3}>
            {metrics.map((metric) => (
              <Grid item xs={12} md={6} lg={4} key={metric.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{metric.name || 'Metric'}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {selectedTab === 2 && (
          <Grid container spacing={3}>
            {dashboards.map((dashboard) => (
              <Grid item xs={12} md={6} lg={4} key={dashboard.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{dashboard.name || 'Dashboard'}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {selectedTab === 3 && (
          <Grid container spacing={3}>
            {alerts.map((alert) => (
              <Grid item xs={12} md={6} lg={4} key={alert.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{alert.name || 'Alert'}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {selectedTab === 4 && (
            <Card>
              <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Events
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Event Type</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Properties</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {events.slice(0, 10).map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>{event.event_type}</TableCell>
                        <TableCell>{event.user_name || 'Anonymous'}</TableCell>
                        <TableCell>
                          {new Date(event.timestamp).toLocaleString('fa-IR')}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={`${Object.keys(event.properties || {}).length} properties`}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              </CardContent>
            </Card>
        )}

        {selectedTab === 5 && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Active Sessions
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Session ID</TableCell>
                      <TableCell>Started</TableCell>
                      <TableCell>Duration</TableCell>
                      <TableCell>Page Views</TableCell>
                      <TableCell>Events</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sessions.slice(0, 10).map((session) => (
                      <TableRow key={session.id}>
                        <TableCell>{session.user_name || 'Anonymous'}</TableCell>
                        <TableCell>{session.session_id}</TableCell>
                        <TableCell>
                          {new Date(session.started_at).toLocaleString('fa-IR')}
                        </TableCell>
                        <TableCell>
                          {session.duration ? `${Math.round(session.duration / 60)} min` : 'Active'}
                        </TableCell>
                        <TableCell>{session.page_views}</TableCell>
                        <TableCell>{session.events_count}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}

        {/* Dialogs حذف شده‌اند */}
      </Box>
    </MainLayout>
  );
};

export default AnalyticsPage;