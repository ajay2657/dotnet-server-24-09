import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  LinearProgress,
  Alert,
  IconButton,
  Chip,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Warning as WarningIcon,
  Security as SecurityIcon,
  People as PeopleIcon,
  Inventory as AssetsIcon,
  LocationOn as ZonesIcon,
  Assignment as AssignmentIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';

import { fetchZones } from '../store/zoneSlice';
import { fetchAssets } from '../store/assetSlice';
import { fetchDashboardAnalytics } from '../store/analyticsSlice';

// Import your chart components
import DoughnutChart from '../Components/charts/DoughnutChart';
import BarChart from '../Components/charts/BarChart';
import PieChart from '../Components/charts/PieChart';

const DashboardHome = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  
  // Redux state
  const { items: assets = [], loading } = useSelector((state) => state.assets || { items: [], loading: false });
  const { items: zones = [] } = useSelector((state) => state.zones || { items: [] });
  const { dashboardData, loading: analyticsLoading, error: analyticsError, lastUpdated } = useSelector((state) => state.analytics || {});

  useEffect(() => {
    dispatch(fetchAssets());
    dispatch(fetchZones());
    dispatch(fetchDashboardAnalytics());
  }, [dispatch]);

  // Manual refresh handler
  const handleRefreshAnalytics = () => {
    dispatch(fetchDashboardAnalytics());
  };

  // Chart data preparation functions remain the same
  const prepareAssetStatusChartData = () => {
    if (dashboardData?.assets?.assetsByType) {
      return {
        labels: dashboardData.assets.assetsByType.map(item => item.type),
        datasets: [{
          data: dashboardData.assets.assetsByType.map(item => item.count),
          backgroundColor: [
            '#00bcd4',
            '#4caf50',
            '#ff9800',
            '#f44336',
            '#9c27b0',
            '#2196f3'
          ],
          borderWidth: 2,
          borderColor: '#1e293b'
        }]
      };
    }
    
    return {
      labels: ['Located', 'In Transit', 'Idle', 'Unauthorized', 'Checkout'],
      datasets: [{
        data: [194, 52, 28, 12, 7],
        backgroundColor: ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#E91E63'],
        borderWidth: 2,
        borderColor: '#1e293b'
      }]
    };
  };

  const prepareZoneDistributionData = () => {
    if (dashboardData?.assetsByZone) {
      return {
        labels: dashboardData.assetsByZone.slice(0, 6).map(zone => zone.zoneName),
        datasets: [{
          label: 'Assets per Zone',
          data: dashboardData.assetsByZone.slice(0, 6).map(zone => zone.assetCount),
          backgroundColor: dashboardData.assetsByZone.slice(0, 6).map(zone => 
            zone.zoneType === 'Restricted' ? '#f44336' : '#00bcd4'
          ),
          borderColor: '#1e293b',
          borderWidth: 1
        }]
      };
    }
    
    return {
      labels: ['Storage', 'Assembly', 'Restricted', 'Warehouse', 'Loading'],
      datasets: [{
        label: 'Assets per Zone',
        data: [120, 80, 56, 45, 32],
        backgroundColor: ['#00bcd4', '#4caf50', '#f44336', '#ff9800', '#9c27b0'],
        borderColor: '#1e293b',
        borderWidth: 1
      }]
    };
  };

  const prepareAlertSeverityData = () => {
    return {
      labels: ['High Priority', 'Medium Priority', 'Low Priority'],
      datasets: [{
        data: [
          dashboardData?.alerts?.highSeverityAlerts || 5,
          dashboardData?.alerts?.mediumSeverityAlerts || 12,
          dashboardData?.alerts?.lowSeverityAlerts || 8
        ],
        backgroundColor: ['#f44336', '#ff9800', '#2196f3'],
        borderWidth: 2,
        borderColor: '#1e293b'
      }]
    };
  };

  // Responsive heights based on screen size
  const getCardHeight = (baseHeight) => ({
    xs: baseHeight - 40,
    sm: baseHeight - 20,
    md: baseHeight,
    lg: baseHeight + 20,
    xl: baseHeight + 40
  });

  const totalAssets = dashboardData?.assets?.totalAssets || assets.length || 256;

  if (loading && !dashboardData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress sx={{ color: '#00bcd4' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ 
      width: '100%', 
      maxWidth: '100%',
      overflowX: 'hidden'
    }}>
      {/* Analytics Loading Indicator */}
      {analyticsLoading && (
        <Box sx={{ mb: { xs: 1, sm: 2 } }}>
          <LinearProgress sx={{ bgcolor: '#1e293b', '& .MuiLinearProgress-bar': { bgcolor: '#00bcd4' } }} />
        </Box>
      )}

      {/* Error Alert */}
      {analyticsError && (
        <Box sx={{ mb: { xs: 1, sm: 2 } }}>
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
        </Box>
      )}

      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
        {/* Row 1: Key Metrics Cards - Enhanced Responsive Heights */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: getCardHeight(220),
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              textAlign: 'center', 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <AssetsIcon sx={{ 
                color: '#00bcd4', 
                fontSize: { xs: 35, sm: 40, md: 45 }, 
                mb: { xs: 1, md: 2 } 
              }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 'bold', 
                color: 'white', 
                mb: 1,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }
              }}>
                {totalAssets.toLocaleString()}
              </Typography>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: 1,
                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                lineHeight: 1.2
              }}>
                Total Assets
              </Typography>
              {dashboardData?.assets?.assetsByType && (
                <Typography variant="caption" sx={{ 
                  color: '#94a3b8',
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  mt: 'auto'
                }}>
                  {dashboardData.assets.assetsByType.length} different types
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: getCardHeight(220),
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              textAlign: 'center', 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <SecurityIcon sx={{ 
                color: '#f44336', 
                fontSize: { xs: 35, sm: 40, md: 45 }, 
                mb: { xs: 1, md: 2 } 
              }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 'bold', 
                color: 'white', 
                mb: 1,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }
              }}>
                {dashboardData?.assets?.assetsInRestrictedZones || 12}
              </Typography>
              <Typography variant="h6" sx={{ 
                color: '#f44336', 
                mb: 1,
                fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem' },
                lineHeight: 1.2,
                wordBreak: 'break-word'
              }}>
                {isMobile ? 'Restricted Assets' : 'Restricted Zones Assets'}
              </Typography>
              <Typography variant="caption" sx={{ 
                color: '#94a3b8',
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                mt: 'auto'
              }}>
                Requires attention
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: getCardHeight(220),
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              textAlign: 'center', 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <WarningIcon sx={{ 
                color: '#ff9800', 
                fontSize: { xs: 35, sm: 40, md: 45 }, 
                mb: { xs: 1, md: 2 } 
              }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 'bold', 
                color: 'white', 
                mb: 1,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }
              }}>
                {dashboardData?.alerts?.totalAlerts || 25}
              </Typography>
              <Typography variant="h6" sx={{ 
                color: '#ff9800', 
                mb: 1,
                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                lineHeight: 1.2
              }}>
                Total Alerts
              </Typography>
              <Typography variant="caption" sx={{ 
                color: '#94a3b8',
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                mt: 'auto'
              }}>
                {dashboardData?.alerts?.unreadAlerts || 8} unread alerts
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: getCardHeight(220),
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              textAlign: 'center', 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <PeopleIcon sx={{ 
                color: '#4caf50', 
                fontSize: { xs: 35, sm: 40, md: 45 }, 
                mb: { xs: 1, md: 2 } 
              }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 'bold', 
                color: 'white', 
                mb: 1,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }
              }}>
                {dashboardData?.users?.totalUsers || 42}
              </Typography>
              <Typography variant="h6" sx={{ 
                color: '#4caf50', 
                mb: 1,
                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                lineHeight: 1.2
              }}>
                Active Users
              </Typography>
              <Typography variant="caption" sx={{ 
                color: '#94a3b8',
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                mt: 'auto'
              }}>
                Currently online
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Row 2: Charts Section - Enhanced Responsive Heights */}
        
        {/* Asset Status Doughnut Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: { xs: 420, sm: 450, md: 480, lg: 500 },
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <AssessmentIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                <Box component="span" sx={{ 
                  wordBreak: 'break-word',
                  lineHeight: 1.2
                }}>
                  Asset Status Distribution
                </Box>
              </Typography>
              <Box sx={{ 
                flex: 1,
                minHeight: { xs: 300, sm: 320, md: 350, lg: 380 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <DoughnutChart 
                  data={prepareAssetStatusChartData()} 
                  title="Asset Status"
                  height={isMobile ? 300 : isTablet ? 320 : 350}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Zone Distribution Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: { xs: 420, sm: 450, md: 480, lg: 500 },
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <ZonesIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                <Box component="span" sx={{ 
                  wordBreak: 'break-word',
                  lineHeight: 1.2
                }}>
                  Assets by Zone
                </Box>
              </Typography>
              <Box sx={{ 
                flex: 1,
                minHeight: { xs: 300, sm: 320, md: 350, lg: 380 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <BarChart 
                  data={prepareZoneDistributionData()} 
                  title="Zone Distribution"
                  height={isMobile ? 300 : isTablet ? 320 : 350}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Alert Severity Pie Chart */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: { xs: 400, sm: 420, md: 450 },
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <WarningIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                Alert Severity
              </Typography>
              <Box sx={{ 
                flex: 1,
                minHeight: { xs: 280, sm: 300, md: 320 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <PieChart 
                  data={prepareAlertSeverityData()} 
                  title="Alert Distribution"
                  height={isMobile ? 280 : isTablet ? 300 : 320}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Zone Analytics Summary */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: { xs: 400, sm: 420, md: 450 },
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <SecurityIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                Zone Analytics
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: { xs: 1.5, sm: 2 }, bgcolor: '#2d3748', borderRadius: 1 }}>
                    <Typography variant="h3" sx={{ 
                      color: '#4caf50', 
                      fontWeight: 'bold',
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      lineHeight: 1.2
                    }}>
                      {dashboardData?.assets?.assetsInUnrestrictedZones || 244}
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      color: '#4caf50',
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      wordBreak: 'break-word'
                    }}>
                      Unrestricted
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: { xs: 1.5, sm: 2 }, bgcolor: '#2d3748', borderRadius: 1 }}>
                    <Typography variant="h3" sx={{ 
                      color: '#f44336', 
                      fontWeight: 'bold',
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      lineHeight: 1.2
                    }}>
                      {dashboardData?.assets?.assetsInRestrictedZones || 12}
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      color: '#f44336',
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      wordBreak: 'break-word'
                    }}>
                      Restricted
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
              
              {/* Zone breakdown list */}
              <Box sx={{ 
                flex: 1,
                maxHeight: { xs: 180, sm: 200, md: 220 }, 
                overflow: 'auto',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#334155',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#64748b',
                  borderRadius: '3px',
                }
              }}>
                {(dashboardData?.assetsByZone?.slice(0, 4) || [
                  { zoneName: 'Storage Area', zoneType: 'Unrestricted', assetCount: 120 },
                  { zoneName: 'Assembly Line', zoneType: 'Unrestricted', assetCount: 80 },
                  { zoneName: 'Secure Vault', zoneType: 'Restricted', assetCount: 56 },
                  { zoneName: 'Loading Dock', zoneType: 'Unrestricted', assetCount: 45 }
                ]).map((zone, index) => (
                  <Box key={zone.zoneId || index} sx={{ 
                    mb: 1, 
                    p: { xs: 1, sm: 1.5 }, 
                    bgcolor: '#334155', 
                    borderRadius: 1 
                  }}>
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 1
                    }}>
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        flex: 1,
                        minWidth: 0
                      }}>
                        <Typography variant="body2" sx={{ 
                          color: 'white', 
                          mr: 1,
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {zone.zoneName}
                        </Typography>
                        <Chip 
                          label={zone.zoneType} 
                          size="small"
                          sx={{
                            bgcolor: zone.zoneType === 'Restricted' ? '#f44336' : '#4caf50',
                            color: 'white',
                            fontSize: { xs: '0.6rem', sm: '0.7rem' },
                            height: { xs: 20, sm: 24 },
                            '& .MuiChip-label': {
                              px: { xs: 0.5, sm: 1 }
                            }
                          }}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        fontSize: { xs: '0.8rem', sm: '0.875rem' }
                      }}>
                        {zone.assetCount}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Metrics */}
        <Grid item xs={12} md={12} lg={4}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white', 
            height: { xs: 400, sm: 420, md: 450 },
            display: 'flex',
            flexDirection: 'column'
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 2, md: 3 },
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <TrendingUpIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                Performance Metrics
              </Typography>
              
              {/* Efficiency Metrics */}
              <Box sx={{ mb: { xs: 2, md: 3 }, flex: 1 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ 
                    color: 'white', 
                    mb: 1,
                    fontSize: { xs: '0.85rem', sm: '0.875rem' },
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>System Efficiency</span>
                    <strong>94.2%</strong>
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={94.2} 
                    sx={{ 
                      bgcolor: '#475569',
                      height: { xs: 6, sm: 8 },
                      borderRadius: 1,
                      '& .MuiLinearProgress-bar': { bgcolor: '#4caf50' }
                    }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ 
                    color: 'white', 
                    mb: 1,
                    fontSize: { xs: '0.85rem', sm: '0.875rem' },
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>Asset Utilization</span>
                    <strong>87.5%</strong>
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={87.5} 
                    sx={{ 
                      bgcolor: '#475569',
                      height: { xs: 6, sm: 8 },
                      borderRadius: 1,
                      '& .MuiLinearProgress-bar': { bgcolor: '#00bcd4' }
                    }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ 
                    color: 'white', 
                    mb: 1,
                    fontSize: { xs: '0.85rem', sm: '0.875rem' },
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>Response Time</span>
                    <strong>76.3%</strong>
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={76.3} 
                    sx={{ 
                      bgcolor: '#475569',
                      height: { xs: 6, sm: 8 },
                      borderRadius: 1,
                      '& .MuiLinearProgress-bar': { bgcolor: '#ff9800' }
                    }}
                  />
                </Box>
              </Box>

              {/* Performance Summary */}
              <Box sx={{ 
                p: { xs: 1.5, sm: 2 }, 
                bgcolor: '#2d3748', 
                borderRadius: 1,
                mt: 'auto'
              }}>
                <Typography variant="body2" sx={{ 
                  color: 'white', 
                  textAlign: 'center',
                  fontSize: { xs: '0.9rem', sm: '0.875rem' }
                }}>
                  <strong>Overall Score: 86/100</strong>
                </Typography>
                <Typography variant="caption" sx={{ 
                  color: '#94a3b8', 
                  display: 'block', 
                  textAlign: 'center', 
                  mt: 0.5,
                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                }}>
                  Excellent performance
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Card sx={{ 
            bgcolor: '#1e293b', 
            color: 'white',
            minHeight: { xs: 300, sm: 350, md: 400 }
          }}>
            <CardContent sx={{ p: { xs: 2, sm: 2, md: 3 } }}>
              <Typography variant="h6" sx={{ 
                color: '#00bcd4', 
                mb: { xs: 1, md: 2 }, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                flexWrap: 'wrap'
              }}>
                <AssignmentIcon sx={{ mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                <Box component="span" sx={{ flex: 1 }}>Recent Activity</Box>
                {lastUpdated && (
                  <Typography variant="caption" sx={{ 
                    color: '#64748b',
                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                  }}>
                    Last updated: {new Date(lastUpdated).toLocaleString()}
                  </Typography>
                )}
              </Typography>
              <Grid container spacing={{ xs: 1, sm: 2 }}>
                {(dashboardData?.recentActivity?.slice(0, 6) || [
                  { action: 'Asset Check-in', details: 'Asset #A001 checked into Storage Area', userName: 'John Doe', createdAt: new Date().toISOString() },
                  { action: 'Zone Access', details: 'User accessed Restricted Zone B', userName: 'Jane Smith', createdAt: new Date().toISOString() },
                  { action: 'Alert Resolved', details: 'High priority alert for Asset #A102 resolved', userName: 'Mike Johnson', createdAt: new Date().toISOString() },
                  { action: 'System Update', details: 'Dashboard analytics refreshed', userName: 'System', createdAt: new Date().toISOString() },
                  { action: 'Asset Transfer', details: 'Asset #A075 moved to Assembly Line', userName: 'Sarah Wilson', createdAt: new Date().toISOString() },
                  { action: 'User Login', details: 'New user session started', userName: 'Alex Brown', createdAt: new Date().toISOString() }
                ]).map((activity, index) => (
                  <Grid item xs={12} sm={6} md={4} key={activity.logId || index}>
                    <Box sx={{ 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: '#2d3748', 
                      borderRadius: 1, 
                      height: '100%',
                      minHeight: { xs: 100, sm: 120 },
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <Typography variant="body2" sx={{ 
                        color: 'white', 
                        fontWeight: 'bold', 
                        mb: 0.5,
                        fontSize: { xs: '0.85rem', sm: '0.875rem' },
                        lineHeight: 1.3
                      }}>
                        {activity.action}
                      </Typography>
                      <Typography variant="caption" sx={{ 
                        color: '#94a3b8', 
                        display: 'block', 
                        mb: 1,
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        lineHeight: 1.3,
                        flex: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {activity.details}
                      </Typography>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 0.5
                      }}>
                        <Typography variant="caption" sx={{ 
                          color: '#00bcd4',
                          fontSize: { xs: '0.7rem', sm: '0.75rem' }
                        }}>
                          {activity.userName || 'System'}
                        </Typography>
                        <Typography variant="caption" sx={{ 
                          color: '#64748b',
                          fontSize: { xs: '0.65rem', sm: '0.7rem' }
                        }}>
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardHome;
