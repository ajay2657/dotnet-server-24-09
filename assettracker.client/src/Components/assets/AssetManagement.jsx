// src/components/assets/AssetManagement.jsx
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Stack,
  Tooltip,
  Divider
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Person as PersonIcon,
  LocationOn as LocationIcon,
  Info as InfoIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import {
  fetchAssets,
  createAsset,
  updateAsset,
  deleteAsset,
  setSelectedAsset,
  clearError
} from '../../store/assetSlice';
import {
  fetchLogsByAssetId,
  clearAssetLogs
} from '../../store/logsSlice';

const AssetManagement = () => {
  const dispatch = useDispatch();
  
  // Redux state access with proper fallbacks
  const assetsState = useSelector((state) => state?.assets) || {};
  const zonesState = useSelector((state) => state?.zones) || {};
  const logsState = useSelector((state) => state?.logs) || {};
  
  const {
    items: assetsItems = [],
    loading = false,
    error = null,
    selectedAsset = null
  } = assetsState;

  const { items: zonesItems = [] } = zonesState;
  const { assetLogs, assetLogsLoading } = logsState;
  
  // Ensure assets and zones are always arrays
  const assets = Array.isArray(assetsItems) ? assetsItems : [];
  const zones = Array.isArray(zonesItems) ? zonesItems : [];
  
  // Local state
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedAssetForView, setSelectedAssetForView] = useState(null);
  
  const [formData, setFormData] = useState({
    assetName: '',
    description: '',
    type: '',
    zoneId: ''
  });
  
  const [formErrors, setFormErrors] = useState({});

  // Asset types
  const assetTypes = [
    'Electronics',
    'Furniture', 
    'Infrastructure',
    'Vehicles',
    'Tools',
    'Equipment',
    'Other'
  ];

  // Helper functions to handle different zone field formats with safety checks
  const getZoneId = (zone) => {
    if (!zone || typeof zone !== 'object') return null;
    return zone.id || zone.zoneId || zone.ZoneId || null;
  };

  const getZoneNameFromZone = (zone) => {
    if (!zone || typeof zone !== 'object') return 'Unknown Zone';
    return zone.name || zone.zoneName || zone.ZoneName || 'Unknown Zone';
  };

  const getZoneTypeFromZone = (zone) => {
    if (!zone || typeof zone !== 'object') return 'Unknown';
    if (zone.type === 'Restricted' || zone.Type === 'Restricted' || zone.type === 1) return 'Restricted';
    return 'Unrestricted';
  };

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.assetName?.trim()) {
      errors.assetName = 'Asset name is required';
    }
    if (!formData.type?.trim()) {
      errors.type = 'Asset type is required';
    }
    if (!formData.zoneId) {
      errors.zoneId = 'Zone selection is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Open dialog for create/edit
  const handleOpenDialog = (asset = null) => {
    if (asset) {
      setEditingAsset(asset);
      setFormData({
        assetName: asset.assetName || '',
        description: asset.description || '',
        type: asset.type || '',
        zoneId: asset.zoneId || ''
      });
    } else {
      setEditingAsset(null);
      setFormData({
        assetName: '',
        description: '',
        type: '',
        zoneId: ''
      });
    }
    setFormErrors({});
    setOpen(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpen(false);
    setEditingAsset(null);
    setFormData({ assetName: '', description: '', type: '', zoneId: '' });
    setFormErrors({});
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        ...formData,
        zoneId: parseInt(formData.zoneId)
      };

      if (editingAsset) {
        await dispatch(updateAsset({ 
          id: editingAsset.assetId, 
          ...payload
        })).unwrap();
      } else {
        await dispatch(createAsset(payload)).unwrap();
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save asset:', error);
    }
  };

  // Handle delete
  const handleDelete = async (assetId) => {
    try {
      await dispatch(deleteAsset(assetId)).unwrap();
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete asset:', error);
    }
  };

  // View asset with logs
  const handleView = (asset) => {
    setSelectedAssetForView(asset);
    setViewOpen(true);
    
    // Fetch logs for this asset
    if (asset?.assetId) {
      dispatch(fetchLogsByAssetId(asset.assetId));
    }
  };

  // Close view dialog
  const handleCloseView = () => {
    setViewOpen(false);
    setSelectedAssetForView(null);
    // Clear asset logs when closing
    dispatch(clearAssetLogs());
  };

  // Get zone name by ID
  const getZoneName = (zoneId) => {
    if (!Array.isArray(zones) || zones.length === 0 || !zoneId) return 'Unknown Zone';
    const zone = zones.find(z => getZoneId(z) === zoneId);
    return zone ? getZoneNameFromZone(zone) : 'Unknown Zone';
  };

  // Get zone type by ID
  const getZoneType = (zoneId) => {
    if (!Array.isArray(zones) || zones.length === 0 || !zoneId) return 'Unknown';
    const zone = zones.find(z => getZoneId(z) === zoneId);
    return zone ? getZoneTypeFromZone(zone) : 'Unknown';
  };

  // Filter assets with safety checks
  const filteredAssets = React.useMemo(() => {
    if (!Array.isArray(assets)) {
      console.warn('Assets is not an array:', assets);
      return [];
    }

    return assets.filter(asset => {
      if (!asset || typeof asset !== 'object') return false;
      
      const matchesSearch = !searchTerm || 
        (asset.assetName && asset.assetName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (asset.description && asset.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesZone = !filterZone || asset.zoneId?.toString() === filterZone;
      const matchesType = !filterType || asset.type === filterType;
      
      return matchesSearch && matchesZone && matchesType;
    });
  }, [assets, searchTerm, filterZone, filterType]);

  // Statistics with safety checks
  const totalAssets = Array.isArray(assets) ? assets.length : 0;
  const totalZones = Array.isArray(zones) ? zones.length : 0;

  // Asset Logs Component (inline for completeness)
  const AssetLogsComponent = ({ logs, loading, error }) => {
    // Format date for display
    const formatDate = (dateString) => {
      if (!dateString) return 'N/A';
      return new Date(dateString).toLocaleString();
    };

    // Get action color
    const getActionColor = (action) => {
      switch (action) {
        case 'ASSET_MOVED':
          return 'primary';
        case 'ASSET_CREATED':
          return 'success';
        case 'ASSET_UPDATED':
          return 'warning';
        case 'ASSET_DELETED':
          return 'error';
        default:
          return 'default';
      }
    };

    // Get action icon
    const getActionIcon = (action) => {
      switch (action) {
        case 'ASSET_MOVED':
          return <LocationIcon sx={{ fontSize: '1rem' }} />;
        case 'ASSET_CREATED':
        case 'ASSET_UPDATED':
        case 'ASSET_DELETED':
          return <HistoryIcon sx={{ fontSize: '1rem' }} />;
        default:
          return <InfoIcon sx={{ fontSize: '1rem' }} />;
      }
    };

    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
          <CircularProgress sx={{ color: '#00bcd4' }} />
          <Typography sx={{ color: 'white', ml: 2 }}>Loading asset logs...</Typography>
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ m: 2 }}>
          Error loading logs: {error}
        </Alert>
      );
    }

    if (!logs || logs.length === 0) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ color: '#94a3b8', mb: 2 }}>
            No Activity Found
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b' }}>
            This asset doesn't have any logged activities yet.
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ bgcolor: '#0f172a' }}>
        {/* Header */}
        <Box sx={{ p: 3, borderBottom: '1px solid #334155' }}>
          <Typography variant="h6" sx={{ color: '#00bcd4', display: 'flex', alignItems: 'center' }}>
            <HistoryIcon sx={{ mr: 1 }} />
            Asset Activity History ({logs.length} entries)
          </Typography>
        </Box>

        {/* Logs Table */}
        <TableContainer sx={{ maxHeight: 400 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: '#1e293b', color: '#00bcd4', fontWeight: 'bold' }}>
                  Action
                </TableCell>
                <TableCell sx={{ bgcolor: '#1e293b', color: '#00bcd4', fontWeight: 'bold' }}>
                  Details
                </TableCell>
                <TableCell sx={{ bgcolor: '#1e293b', color: '#00bcd4', fontWeight: 'bold' }}>
                  User
                </TableCell>
                <TableCell sx={{ bgcolor: '#1e293b', color: '#00bcd4', fontWeight: 'bold' }}>
                  Zone
                </TableCell>
                <TableCell sx={{ bgcolor: '#1e293b', color: '#00bcd4', fontWeight: 'bold' }}>
                  Date & Time
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.map((log) => (
                <TableRow 
                  key={log.logId} 
                  hover 
                  sx={{ 
                    '&:hover': { bgcolor: '#2d3748' },
                    bgcolor: '#1e293b'
                  }}
                >
                  <TableCell sx={{ color: 'white' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {getActionIcon(log.action)}
                      <Chip
                        label={log.action || 'UNKNOWN'}
                        color={getActionColor(log.action)}
                        size="small"
                        variant="filled"
                      />
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ color: 'white', maxWidth: 250 }}>
                    <Tooltip title={log.details || 'No details'} arrow>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {log.details || 'No details provided'}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell sx={{ color: 'white' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PersonIcon sx={{ fontSize: '1rem', color: '#94a3b8' }} />
                      <Typography variant="body2">
                        User #{log.userId || 'Unknown'}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ color: 'white' }}>
                    {log.zoneId ? (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <LocationIcon sx={{ fontSize: '1rem', color: '#94a3b8' }} />
                        <Typography variant="body2">
                          Zone #{log.zoneId}
                        </Typography>
                      </Stack>
                    ) : (
                      <Typography variant="body2" sx={{ color: '#64748b' }}>
                        N/A
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>
                    <Typography variant="body2">
                      {formatDate(log.createdAt)}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  // Show loading or error state
  if (loading && totalAssets === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', bgcolor: '#0f172a' }}>
        <CircularProgress sx={{ color: '#00bcd4' }} />
        <Typography sx={{ color: 'white', ml: 2 }}>Loading assets...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Header */}
      <Typography variant="h4" sx={{ color: 'white', mb: 3 }}>
        Asset Management
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#00bcd4' }}>Total Assets</Typography>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {totalAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#00bcd4' }}>Zones Available</Typography>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {totalZones}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#00bcd4' }}>Filtered Results</Typography>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {filteredAssets.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#00bcd4' }}>Asset Types</Typography>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {assetTypes.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search assets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            flex: 1,
            minWidth: 200,
            '& .MuiOutlinedInput-root': {
              bgcolor: '#1e293b',
              color: 'white',
              '& fieldset': { borderColor: '#334155' },
              '& input': { color: 'white' }
            }
          }}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: '#94a3b8', mr: 1 }} />
          }}
        />
        
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel sx={{ color: '#00bcd4' }}>Filter by Zone</InputLabel>
          <Select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            sx={{
              bgcolor: '#1e293b',
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
            }}
          >
            <MenuItem value="">All Zones</MenuItem>
            {Array.isArray(zones) && zones.map(zone => {
              const zoneId = getZoneId(zone);
              const zoneName = getZoneNameFromZone(zone);
              return zoneId ? (
                <MenuItem key={zoneId} value={zoneId.toString()}>
                  {zoneName}
                </MenuItem>
              ) : null;
            })}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel sx={{ color: '#00bcd4' }}>Filter by Type</InputLabel>
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            sx={{
              bgcolor: '#1e293b',
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
            }}
          >
            <MenuItem value="">All Types</MenuItem>
            {assetTypes.map(type => (
              <MenuItem key={type} value={type}>{type}</MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ bgcolor: '#00bcd4', '&:hover': { bgcolor: '#0097a7' } }}
        >
          Add Asset
        </Button>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => dispatch(fetchAssets())}
          sx={{ color: '#00bcd4', borderColor: '#00bcd4' }}
        >
          Refresh
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
          {typeof error === 'string' ? error : JSON.stringify(error)}
        </Alert>
      )}

      {/* Assets Table */}
      <Card sx={{ bgcolor: '#1e293b' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>ID</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Zone</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Zone Type</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Description</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress sx={{ color: '#00bcd4' }} />
                  </TableCell>
                </TableRow>
              ) : !Array.isArray(filteredAssets) || filteredAssets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: '#94a3b8' }}>
                    {totalAssets === 0 ? 'No assets found. Create your first asset!' : 'No assets match your search criteria'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredAssets.map((asset) => (
                  <TableRow key={asset?.assetId || Math.random()} hover sx={{ '&:hover': { bgcolor: '#2d3748' } }}>
                    <TableCell sx={{ color: 'white' }}>#{asset?.assetId || 'N/A'}</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                      {asset?.assetName || 'Unknown Asset'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={asset?.type || 'Unknown'}
                        size="small"
                        sx={{ bgcolor: '#334155', color: 'white' }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: 'white' }}>
                      {getZoneName(asset?.zoneId)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getZoneType(asset?.zoneId)}
                        size="small"
                        color={getZoneType(asset?.zoneId) === 'Restricted' ? 'error' : 'success'}
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8', maxWidth: 200 }}>
                      {asset?.description || 'No description'}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <IconButton
                          size="small"
                          onClick={() => handleView(asset)}
                          sx={{ color: '#00bcd4' }}
                          title="View Details & Logs"
                        >
                          <ViewIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(asset)}
                          sx={{ color: '#ff9800' }}
                          title="Edit Asset"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteConfirm(asset)}
                          sx={{ color: '#f44336' }}
                          title="Delete Asset"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          {editingAsset ? 'Edit Asset' : 'Create New Asset'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748', pt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Asset Name"
                value={formData.assetName}
                onChange={(e) => handleInputChange('assetName', e.target.value)}
                error={!!formErrors.assetName}
                helperText={formErrors.assetName}
                sx={{
                  '& .MuiOutlinedInput-root': { bgcolor: '#1e293b', color: 'white' },
                  '& .MuiInputLabel-root': { color: '#00bcd4' }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formErrors.type}>
                <InputLabel sx={{ color: '#00bcd4' }}>Asset Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  sx={{
                    bgcolor: '#1e293b',
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                  }}
                >
                  {assetTypes.map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
                {formErrors.type && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {formErrors.type}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth error={!!formErrors.zoneId}>
                <InputLabel sx={{ color: '#00bcd4' }}>Zone</InputLabel>
                <Select
                  value={formData.zoneId}
                  onChange={(e) => handleInputChange('zoneId', e.target.value)}
                  sx={{
                    bgcolor: '#1e293b',
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                  }}
                >
                  {Array.isArray(zones) && zones.map(zone => {
                    const zoneId = getZoneId(zone);
                    const zoneName = getZoneNameFromZone(zone);
                    const zoneType = getZoneTypeFromZone(zone);
                    return zoneId ? (
                      <MenuItem key={zoneId} value={zoneId}>
                        {zoneName} ({zoneType})
                      </MenuItem>
                    ) : null;
                  })}
                </Select>
                {formErrors.zoneId && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                    {formErrors.zoneId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': { bgcolor: '#1e293b', color: 'white' },
                  '& .MuiInputLabel-root': { color: '#00bcd4' }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748', p: 2 }}>
          <Button onClick={handleCloseDialog} sx={{ color: '#94a3b8' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: '#00bcd4', '&:hover': { bgcolor: '#0097a7' } }}
          >
            {editingAsset ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Enhanced View Dialog with Logs */}
      <Dialog 
        open={viewOpen} 
        onClose={handleCloseView} 
        maxWidth="lg" 
        fullWidth
        PaperProps={{
          sx: { bgcolor: '#0f172a', maxHeight: '90vh' }
        }}
      >
        <DialogTitle sx={{ 
          bgcolor: '#1e293b', 
          color: 'white', 
          borderBottom: '1px solid #334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1 }} />
            Asset Details & Activity History
          </Box>
          <IconButton
            onClick={handleCloseView}
            sx={{ color: '#94a3b8' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#0f172a', p: 0 }}>
          {selectedAssetForView && (
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '70vh' }}>
              {/* Asset Details Section */}
              <Box sx={{ p: 3, borderBottom: '1px solid #334155' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Asset ID</Typography>
                    <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                      #{selectedAssetForView?.assetId || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Asset Name</Typography>
                    <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                      {selectedAssetForView?.assetName || 'Unknown'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Type</Typography>
                    <Chip
                      label={selectedAssetForView?.type || 'Unknown'}
                      sx={{ bgcolor: '#334155', color: 'white', mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Current Zone</Typography>
                    <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                      {getZoneName(selectedAssetForView?.zoneId)} 
                      <Chip 
                        label={getZoneType(selectedAssetForView?.zoneId)}
                        size="small"
                        color={getZoneType(selectedAssetForView?.zoneId) === 'Restricted' ? 'error' : 'success'}
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Description</Typography>
                    <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                      {selectedAssetForView?.description || 'No description provided'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Asset Logs Section */}
              <Box sx={{ flex: 1, overflow: 'hidden' }}>
                <AssetLogsComponent 
                  logs={assetLogs} 
                  loading={assetLogsLoading}
                  error={logsState.error}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#1e293b', borderTop: '1px solid #334155' }}>
          <Button 
            onClick={handleCloseView} 
            sx={{ color: '#00bcd4' }}
            startIcon={<CloseIcon />}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          Confirm Delete
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748' }}>
          <Typography sx={{ color: 'white', pt: 2 }}>
            Are you sure you want to delete "{deleteConfirm?.assetName || 'this asset'}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748' }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ color: '#94a3b8' }}>
            Cancel
          </Button>
          <Button
            onClick={() => handleDelete(deleteConfirm?.assetId)}
            variant="contained"
            color="error"
            disabled={!deleteConfirm?.assetId}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssetManagement;
