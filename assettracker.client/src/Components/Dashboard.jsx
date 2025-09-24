import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  TextField,
  IconButton,
  Avatar,
  CircularProgress,
  Paper,
  Chip,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Inventory as AssetsIcon,
  LocationOn as ZonesIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
  Security as SecurityIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { fetchAssets } from '../store/assetSlice';
import { fetchZones } from '../store/zoneSlice';
import { fetchAlerts, markAlertAsRead, deleteAlert } from '../store/alertsSlice';
import { fetchDashboardAnalytics } from '../store/analyticsSlice';
import AssetManagement from './assets/AssetManagement';
import ZoneManagement from './assets/ZoneManagement';
import AlertsNotification from './alerts/AlertsNotification';

const Dashboard = () => {
  const dispatch = useDispatch();
  
  // Redux state
  const { items: assets = [], loading: assetsLoading } = useSelector((state) => state.assets || { items: [], loading: false });
  const { items: zones = [] } = useSelector((state) => state.zones || { items: [] });
  const { user } = useSelector((state) => state.auth || {});
  const { items: alerts = [], unreadCount, loading: alertsLoading } = useSelector((state) => state.alerts || { items: [], unreadCount: 0, loading: false });
  
  // Analytics state
  const { dashboardData, loading: analyticsLoading, error: analyticsError, lastUpdated } = useSelector((state) => state.analytics || {});

  console.log("Dashboard Data:", dashboardData);
  console.log("Analytics Loading:", analyticsLoading);
  console.log("Analytics Error:", analyticsError);
  
  const [activeTab, setActiveTab] = useState('dashboard');

  // Fetch data including analytics
  useEffect(() => {
    console.log("Dashboard component mounted, fetching data...");
    dispatch(fetchAssets());
    dispatch(fetchZones());
    dispatch(fetchAlerts());
    dispatch(fetchDashboardAnalytics());
  }, [dispatch]);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'assets', label: 'Assets', icon: <AssetsIcon /> },
    { id: 'zones', label: 'Zones', icon: <ZonesIcon /> },
    { id: 'reports', label: 'Reports', icon: <ReportsIcon /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
  ];

  // Alert handlers
  const handleMarkAsRead = (alertId) => {
    dispatch(markAlertAsRead(alertId));
  };

  const handleDeleteAlert = (alertId) => {
    dispatch(deleteAlert(alertId));
  };

  // Manual refresh handler
  const handleRefreshAnalytics = () => {
    console.log("Refreshing analytics...");
    dispatch(fetchDashboardAnalytics());
  };

  if (assetsLoading && !dashboardData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: '#0f172a' }}>
        <CircularProgress sx={{ color: '#00bcd4' }} />
        <Typography sx={{ color: 'white', ml: 2 }}>Loading dashboard...</Typography>
      </Box>
    );
  }

  const renderDashboard = () => (
    <Grid container spacing={3}>
      {/* Analytics Loading Indicator */}
      {analyticsLoading && (
        <Grid item xs={12}>
          <LinearProgress sx={{ bgcolor: '#1e293b', '& .MuiLinearProgress-bar': { bgcolor: '#00bcd4' } }} />
        </Grid>
      )}

      {/* Error Alert */}
      {analyticsError && (
        <Grid item xs={12}>
          <Alert 
            severity="error" 
            action={
              <IconButton
                aria-label="refresh"
                color="inherit"
                size="small"
                onClick={handleRefreshAnalytics}
              >
                <RefreshIcon />
              </IconButton>
            }
            sx={{ bgcolor: '#1e293b', color: 'white' }}
          >
            Failed to load analytics: {analyticsError}. Click refresh to retry.
          </Alert>
        </Grid>
      )}

      {/* Row 1: Key Metrics */}
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white', height: 140 }}>
          <CardContent sx={{ textAlign: 'center', p: 2 }}>
            <AssetsIcon sx={{ color: '#00bcd4', fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
              {dashboardData?.assets?.totalAssets || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: '#00bcd4' }}>
              Total Assets
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white', height: 140 }}>
          <CardContent sx={{ textAlign: 'center', p: 2 }}>
            <SecurityIcon sx={{ color: '#f44336', fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
              {dashboardData?.assets?.assetsInRestrictedZones || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: '#f44336' }}>
              In Restricted Zones
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white', height: 140 }}>
          <CardContent sx={{ textAlign: 'center', p: 2 }}>
            <WarningIcon sx={{ color: '#ff9800', fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
              {dashboardData?.alerts?.totalAlerts || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: '#ff9800' }}>
              Total Alerts
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white', height: 140 }}>
          <CardContent sx={{ textAlign: 'center', p: 2 }}>
            <PeopleIcon sx={{ color: '#4caf50', fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
              {dashboardData?.users?.totalUsers || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: '#4caf50' }}>
              Total Users
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Row 2: Zone Analytics */}
      <Grid item xs={12} md={6}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2, display: 'flex', alignItems: 'center' }}>
              <ZonesIcon sx={{ mr: 1 }} />
              Assets by Zone Type
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
                  <Typography variant="h3" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                    {dashboardData?.assets?.assetsInUnrestrictedZones || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#4caf50' }}>
                    Unrestricted Zones
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
                  <Typography variant="h3" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                    {dashboardData?.assets?.assetsInRestrictedZones || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#f44336' }}>
                    Restricted Zones
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Asset Types Breakdown */}
      <Grid item xs={12} md={6}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2 }}>
              Assets by Type
            </Typography>
            <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
              {dashboardData?.assets?.assetsByType?.map((assetType, index) => (
                <Box key={assetType.type} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="body2" sx={{ color: 'white' }}>
                      {assetType.type}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'white', fontWeight: 'bold' }}>
                      {assetType.count} ({assetType.percentage}%)
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={assetType.percentage} 
                    sx={{ 
                      bgcolor: '#475569',
                      '& .MuiLinearProgress-bar': { 
                        bgcolor: ['#00bcd4', '#4caf50', '#ff9800', '#f44336', '#9c27b0'][index % 5]
                      }
                    }}
                  />
                </Box>
              ))}
              {(!dashboardData?.assets?.assetsByType || dashboardData.assets.assetsByType.length === 0) && (
                <Typography sx={{ color: '#94a3b8', textAlign: 'center', py: 2 }}>
                  No asset type data available
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Zone Distribution */}
      <Grid item xs={12} md={6}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2 }}>
              Zone Distribution
            </Typography>
            <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
              {dashboardData?.assetsByZone?.slice(0, 5).map((zone, index) => (
                <Box key={zone.zoneId} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: 'white', mr: 1 }}>
                        {zone.zoneName}
                      </Typography>
                      <Chip 
                        label={zone.zoneType} 
                        size="small"
                        sx={{
                          bgcolor: zone.zoneType === 'Restricted' ? '#f44336' : '#4caf50',
                          color: 'white',
                          fontSize: '0.7rem'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: 'white', fontWeight: 'bold' }}>
                      {zone.assetCount}
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={zone.percentage || 0} 
                    sx={{ 
                      bgcolor: '#475569',
                      '& .MuiLinearProgress-bar': { 
                        bgcolor: zone.zoneType === 'Restricted' ? '#f44336' : '#4caf50' 
                      }
                    }}
                  />
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Alert Summary */}
      <Grid item xs={12} md={6}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2 }}>
              Alert Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
                  <Typography variant="h3" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                    {dashboardData?.alerts?.highSeverityAlerts || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#f44336' }}>
                    High
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
                  <Typography variant="h3" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                    {dashboardData?.alerts?.mediumSeverityAlerts || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#ff9800' }}>
                    Medium
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
                  <Typography variant="h3" sx={{ color: '#2196f3', fontWeight: 'bold' }}>
                    {dashboardData?.alerts?.lowSeverityAlerts || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#2196f3' }}>
                    Low
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            <Box sx={{ mt: 2, p: 2, bgcolor: '#2d3748', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ color: 'white' }}>
                Unread: <strong>{dashboardData?.alerts?.unreadAlerts || 0}</strong> | 
                Active: <strong>{dashboardData?.alerts?.activeAlerts || 0}</strong> | 
                Total: <strong>{dashboardData?.alerts?.totalAlerts || 0}</strong>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid item xs={12}>
        <Card sx={{ bgcolor: '#1e293b', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2, display: 'flex', alignItems: 'center' }}>
              <AssignmentIcon sx={{ mr: 1 }} />
              Recent Activity
              {lastUpdated && (
                <Typography variant="caption" sx={{ color: '#64748b', ml: 'auto' }}>
                  Last updated: {new Date(lastUpdated).toLocaleString()}
                </Typography>
              )}
            </Typography>
            <Grid container spacing={2}>
              {dashboardData?.recentActivity?.slice(0, 6).map((activity, index) => (
                <Grid item xs={12} sm={6} md={4} key={activity.logId}>
                  <Box sx={{ p: 2, bgcolor: '#2d3748', borderRadius: 1, height: '100%' }}>
                    <Typography variant="body2" sx={{ color: 'white', fontWeight: 'bold', mb: 0.5 }}>
                      {activity.action}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 1 }}>
                      {activity.details}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#00bcd4' }}>
                        {activity.userName || 'Unknown User'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
            {(!dashboardData?.recentActivity || dashboardData.recentActivity.length === 0) && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography sx={{ color: '#94a3b8' }}>No recent activity</Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Box sx={{ width: 240, bgcolor: '#1e293b', borderRight: '1px solid #334155' }}>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ color: '#00bcd4', mb: 3, fontWeight: 'bold' }}>
            Asset Location Tracker
          </Typography>
        </Box>
        
        <List>
          {sidebarItems.map((item) => (
            <ListItem key={item.id} disablePadding>
              <ListItemButton
                selected={activeTab === item.id}
                onClick={() => setActiveTab(item.id)}
                sx={{
                  '&.Mui-selected': {
                    bgcolor: '#00bcd4',
                    '&:hover': { bgcolor: '#0097a7' }
                  },
                  '&:hover': { bgcolor: '#334155' },
                  color: 'white'
                }}
              >
                <ListItemIcon sx={{ color: 'inherit' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* User Info */}
        <Box sx={{ position: 'absolute', bottom: 20, left: 16, right: 16 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: '#00bcd4', width: 32, height: 32 }}>
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
            <Box>
              <Typography variant="body2" sx={{ color: 'white' }}>
                {user?.name || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                {user?.type === 1 ? 'Supervisor' : 'Worker'}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar with Alerts Notification */}
        <AppBar position="static" sx={{ bgcolor: '#1e293b', boxShadow: 'none', borderBottom: '1px solid #334155' }}>
          <Toolbar>
            <Typography variant="h5" sx={{ flex: 1, color: 'white', textTransform: 'capitalize' }}>
              {activeTab}
            </Typography>
            <TextField
              size="small"
              placeholder="Search..."
              sx={{
                mr: 2,
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#334155',
                  color: 'white',
                  '& fieldset': { borderColor: '#475569' },
                  '& input': { color: 'white' }
                }
              }}
              InputProps={{
                endAdornment: <SearchIcon sx={{ color: '#94a3b8' }} />
              }}
            />
          
              <IconButton
                onClick={handleRefreshAnalytics}
                sx={{ color: '#00bcd4', mr: 1 }}
                title="Refresh Analytics"
              >
                <RefreshIcon />
              </IconButton>
          
            <AlertsNotification
              alerts={alerts}
              unreadCount={unreadCount}
              onMarkAsRead={handleMarkAsRead}
              onDeleteAlert={handleDeleteAlert}
              loading={alertsLoading}
            />
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box sx={{ flex: 1, p: 3, bgcolor: '#0f172a' }}>
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'assets' && <AssetManagement />}
          {activeTab === 'zones' && <ZoneManagement />}
          {activeTab === 'reports' && (
            <Typography variant="h6" sx={{ color: 'white' }}>Reports Coming Soon...</Typography>
          )}
          {activeTab === 'settings' && (
            <Typography variant="h6" sx={{ color: 'white' }}>Settings Coming Soon...</Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
