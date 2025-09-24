import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Inventory as AssetsIcon,
  LocationOn as ZonesIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon,
  People as UsersIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { logout } from '../../store/authSlice';

const ResponsiveSidebar = ({ 
  drawerWidth = 240, 
  mobileDrawerOpen, 
  onMobileDrawerToggle 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user } = useSelector((state) => state.auth || {});

  // Base sidebar items available to all users
  const baseSidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { id: 'assets', label: 'Assets', icon: <AssetsIcon />, path: '/dashboard/assets' },
    { id: 'zones', label: 'Zones', icon: <ZonesIcon />, path: '/dashboard/zones' },
  ];

  // Supervisor-only items (type 1)
  const supervisorItems = [
    { id: 'users', label: 'Users', icon: <UsersIcon />, path: '/dashboard/users' },
    { id: 'asset-permissions', label: 'Asset Permissions', icon: <SettingsIcon />, path: '/dashboard/asset-permissions' },
  ];

  // Common items for all users
  const commonItems = [
    { id: 'reports', label: 'Reports', icon: <ReportsIcon />, path: '/dashboard/reports' },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon />, path: '/dashboard/settings' },
  ];

  // Build sidebar items based on user type
  const sidebarItems = [
    ...baseSidebarItems,
    ...(user?.type === 1 ? supervisorItems : []),
    ...commonItems
  ];

  const handleNavigation = (path) => {
    navigate(path);
    // Close mobile drawer after navigation
    if (isMobile && onMobileDrawerToggle) {
      onMobileDrawerToggle();
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Drawer content
  const drawerContent = (
    <Box 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: '#1e293b',
        color: 'white',
        // Remove any margin or padding that might cause gaps
        m: 0,
        p: 0,
      }}
    >
      {/* Header */}
      <Box sx={{ p: { xs: 1.5, md: 2 } }}>
        <Typography 
          variant="h6" 
          sx={{ 
            color: '#00bcd4', 
            fontWeight: 'bold',
            fontSize: { xs: '1.1rem', md: '1.25rem' },
            lineHeight: 1.2,
            textAlign: { xs: 'center', md: 'left' }
          }}
        >
          Asset Location Tracker
        </Typography>
      </Box>

      <Divider sx={{ bgcolor: '#334155' }} />
      
      {/* Navigation Items */}
      <List sx={{ flexGrow: 1, py: 0 }}>
        {sidebarItems.map((item) => (
          <ListItem key={item.id} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleNavigation(item.path)}
              sx={{
                py: { xs: 1, md: 1.5 },
                px: { xs: 2, md: 2 },
                '&.Mui-selected': {
                  bgcolor: '#00bcd4',
                  '&:hover': { bgcolor: '#0097a7' },
                  '& .MuiListItemIcon-root': { color: 'white' },
                  '& .MuiListItemText-primary': { 
                    fontWeight: 'bold',
                    color: 'white' 
                  }
                },
                '&:hover': { 
                  bgcolor: '#334155',
                  '& .MuiListItemIcon-root': { color: '#00bcd4' }
                },
                color: 'white',
                transition: theme.transitions.create(['background-color', 'color'], {
                  duration: theme.transitions.duration.short,
                }),
              }}
            >
              <ListItemIcon 
                sx={{ 
                  color: 'inherit',
                  minWidth: { xs: 35, md: 40 }
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label} 
                primaryTypographyProps={{
                  fontSize: { xs: '0.875rem', md: '0.9rem' },
                  fontWeight: location.pathname === item.path ? 'bold' : 'normal'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ bgcolor: '#334155' }} />

      {/* User Info and Logout */}
      <Box sx={{ p: { xs: 1.5, md: 2 } }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1
        }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1, 
            flex: 1,
            minWidth: 0
          }}>
            <Avatar sx={{ 
              bgcolor: '#00bcd4', 
              width: { xs: 28, md: 32 }, 
              height: { xs: 28, md: 32 },
              fontSize: { xs: '0.875rem', md: '1rem' }
            }}>
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'white', 
                  whiteSpace: 'nowrap', 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis',
                  fontSize: { xs: '0.8rem', md: '0.875rem' },
                  fontWeight: 500
                }}
              >
                {user?.name || 'User'}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: '#94a3b8',
                  fontSize: { xs: '0.7rem', md: '0.75rem' }
                }}
              >
                {user?.type === 1 ? 'Supervisor' : 'Worker'}
              </Typography>
            </Box>
          </Box>
          <Tooltip title="Logout">
            <IconButton
              onClick={handleLogout}
              size="small"
              sx={{ 
                color: '#94a3b8', 
                p: { xs: 0.5, md: 1 },
                '&:hover': { 
                  color: '#ef4444', 
                  bgcolor: 'rgba(239, 68, 68, 0.1)' 
                } 
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ 
        width: { md: drawerWidth }, 
        flexShrink: { md: 0 },
        // Ensure no margin or padding that could cause gaps
        m: 0,
        p: 0,
      }}
      aria-label="navigation drawer"
    >
      {/* Mobile drawer (temporary) */}
      <Drawer
        variant="temporary"
        open={mobileDrawerOpen}
        onClose={onMobileDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            border: 'none',
            // Remove any margin that might cause gaps
            m: 0,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer (permanent) */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            border: 'none',
            position: 'relative', // Changed from fixed to relative
            height: '100vh',
            // Remove any margin that might cause gaps
            m: 0,
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default ResponsiveSidebar;
