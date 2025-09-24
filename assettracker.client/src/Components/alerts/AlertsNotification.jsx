import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Popover,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  Chip,
  Stack,
  Paper
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  MarkEmailRead as MarkReadIcon
} from '@mui/icons-material';

const AlertsNotification = ({ alerts, unreadCount, onMarkAsRead, onDeleteAlert, loading }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'HIGH':
        return <ErrorIcon sx={{ color: '#f44336' }} />;
      case 'MEDIUM':
        return <WarningIcon sx={{ color: '#ff9800' }} />;
      case 'LOW':
        return <InfoIcon sx={{ color: '#2196f3' }} />;
      default:
        return <InfoIcon sx={{ color: '#94a3b8' }} />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'HIGH':
        return '#f44336';
      case 'MEDIUM':
        return '#ff9800';
      case 'LOW':
        return '#2196f3';
      default:
        return '#94a3b8';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleMarkAsRead = (alertId, event) => {
    event.stopPropagation();
    onMarkAsRead(alertId);
  };

  const handleDelete = (alertId, event) => {
    event.stopPropagation();
    onDeleteAlert(alertId);
  };

  return (
    <>
      <IconButton 
        sx={{ color: '#ff9800' }}
        onClick={handleClick}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            border: '1px solid #334155',
            maxWidth: 400,
            maxHeight: 500,
            overflow: 'hidden'
          }
        }}
      >
        <Box sx={{ p: 2, borderBottom: '1px solid #334155' }}>
          <Typography variant="h6" sx={{ color: '#00bcd4', display: 'flex', alignItems: 'center' }}>
            <NotificationsIcon sx={{ mr: 1 }} />
            Alerts ({unreadCount} unread)
          </Typography>
        </Box>

        <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
          {loading ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography sx={{ color: '#94a3b8' }}>Loading alerts...</Typography>
            </Box>
          ) : alerts.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <CheckCircleIcon sx={{ color: '#4caf50', fontSize: 48, mb: 1 }} />
              <Typography variant="h6" sx={{ color: '#4caf50', mb: 1 }}>
                All Clear!
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                No alerts at this time
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {alerts.map((alert, index) => (
                <React.Fragment key={alert.alertId}>
                  <ListItem
                    sx={{
                      bgcolor: alert.isRead ? '#1e293b' : '#2d3748',
                      '&:hover': { bgcolor: '#374151' },
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      p: 2
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                      <ListItemIcon sx={{ minWidth: 'auto', mr: 1, mt: 0.5 }}>
                        {getSeverityIcon(alert.severity)}
                      </ListItemIcon>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Chip
                            label={alert.severity || 'INFO'}
                            size="small"
                            sx={{
                              bgcolor: getSeverityColor(alert.severity),
                              color: 'white',
                              fontWeight: 'bold',
                              mr: 1
                            }}
                          />
                          {!alert.isRead && (
                            <Chip
                              label="NEW"
                              size="small"
                              sx={{
                                bgcolor: '#00bcd4',
                                color: 'white',
                                fontWeight: 'bold'
                              }}
                            />
                          )}
                        </Box>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: 'white', 
                            mb: 1,
                            fontWeight: alert.isRead ? 'normal' : 'bold'
                          }}
                        >
                          {alert.alertMessage}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                          Asset #{alert.assetId} • Zone #{alert.zoneId} • {formatDate(alert.createdAt)}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      {!alert.isRead && (
                        <Button
                          size="small"
                          startIcon={<MarkReadIcon />}
                          onClick={(e) => handleMarkAsRead(alert.alertId, e)}
                          sx={{ 
                            color: '#00bcd4',
                            textTransform: 'none',
                            fontSize: '0.75rem'
                          }}
                        >
                          Mark as Read
                        </Button>
                      )}
                      <Button
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={(e) => handleDelete(alert.alertId, e)}
                        sx={{ 
                          color: '#f44336',
                          textTransform: 'none',
                          fontSize: '0.75rem'
                        }}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </ListItem>
                  {index < alerts.length - 1 && (
                    <Divider sx={{ bgcolor: '#334155' }} />
                  )}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>

        {alerts.length > 0 && (
          <Box sx={{ p: 2, borderTop: '1px solid #334155', textAlign: 'center' }}>
            <Button
              variant="outlined"
              size="small"
              sx={{ 
                color: '#00bcd4', 
                borderColor: '#00bcd4',
                textTransform: 'none'
              }}
              onClick={handleClose}
            >
              Close
            </Button>
          </Box>
        )}
      </Popover>
    </>
  );
};

export default AlertsNotification;
