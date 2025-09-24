import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  TextField,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import ResponsiveSidebar from './Sidebar';
import AlertsNotification from '../alerts/AlertsNotification';
import { fetchDashboardAnalytics } from '../../store/analyticsSlice';
import { fetchAlerts, markAlertAsRead, deleteAlert } from '../../store/alertsSlice';

const DRAWER_WIDTH = 240;

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Redux state for alerts
  const { items: alerts = [], unreadCount, loading: alertsLoading } = useSelector(
    (state) => state.alerts || { items: [], unreadCount: 0, loading: false }
  );

  useEffect(() => {
    dispatch(fetchDashboardAnalytics());
    dispatch(fetchAlerts());
  }, [dispatch]);

  // Alert handlers
  const handleMarkAsRead = (alertId) => {
    dispatch(markAlertAsRead(alertId));
  };

  const handleDeleteAlert = (alertId) => {
    dispatch(deleteAlert(alertId));
  };

  // Manual refresh handler
  const handleRefreshAnalytics = () => {
    dispatch(fetchDashboardAnalytics());
    dispatch(fetchAlerts());
  };

  // Handle drawer toggle for mobile
  const handleDrawerToggle = () => {
    setMobileDrawerOpen(!mobileDrawerOpen);
  };

  return (
    <Box sx={{ display: 'flex', bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Responsive Sidebar */}
      <ResponsiveSidebar
        drawerWidth={DRAWER_WIDTH}
        mobileDrawerOpen={mobileDrawerOpen}
        onMobileDrawerToggle={handleDrawerToggle}
      />

      {/* Main Content Container - This fixes the gap */}
      <Box 
        sx={{ 
          flexGrow: 1,
          display: 'flex', 
          flexDirection: 'column',
          // Remove the margin and width calculations that cause gaps
          minHeight: '100vh',
          bgcolor: '#0f172a',
        }}
      >
        {/* Top Bar with Integrated Notifications */}
        <AppBar 
          position="sticky" // Changed from fixed to sticky
          sx={{ 
            bgcolor: '#1e293b', 
            boxShadow: 'none', 
            borderBottom: '1px solid #334155',
            // Remove the width and margin calculations
            zIndex: theme.zIndex.drawer - 1, // Lower z-index to stay below drawer
          }}
        >
          <Toolbar>
            {/* Mobile menu button */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ 
                mr: 2, 
                display: { md: 'none' },
                color: '#00bcd4',
                '&:hover': { bgcolor: '#334155' }
              }}
            >
              <MenuIcon />
            </IconButton>

            <Typography variant="h5" sx={{ flex: 1, color: 'white' }}>
              Asset Location Tracker
            </Typography>
            
            {/* Search Field */}
            <TextField
              size="small"
              placeholder="Search..."
              sx={{
                mr: 2,
                width: { xs: 120, sm: 200, md: 250 },
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#334155',
                  color: 'white',
                  '& fieldset': { borderColor: '#475569' },
                  '& input': { color: 'white' },
                  '&:hover fieldset': { borderColor: '#64748b' },
                  '&.Mui-focused fieldset': { borderColor: '#00bcd4' }
                }
              }}
              InputProps={{
                endAdornment: <SearchIcon sx={{ color: '#94a3b8' }} />
              }}
            />

            {/* Refresh Analytics Button */}
            <IconButton
              onClick={handleRefreshAnalytics}
              sx={{ 
                color: '#00bcd4', 
                mr: 1,
                '&:hover': { bgcolor: '#334155' }
              }}
              title="Refresh Analytics & Alerts"
            >
              <RefreshIcon />
            </IconButton>

            {/* Alerts Notification Component */}
            <AlertsNotification
              alerts={alerts}
              unreadCount={unreadCount}
              onMarkAsRead={handleMarkAsRead}
              onDeleteAlert={handleDeleteAlert}
              loading={alertsLoading}
            />
          </Toolbar>
        </AppBar>

        {/* Content - This is where nested routes will render */}
        <Box 
          component="main"
          sx={{ 
            flexGrow: 1, 
            p: { xs: 2, sm: 3 }, 
            bgcolor: '#0f172a',
            width: '100%',
            // Remove overflow hidden that might cause layout issues
            minHeight: 'calc(100vh - 64px)', // Subtract AppBar height
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
