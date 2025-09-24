// src/components/zones/ZoneManagement.jsx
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
  Switch,
  FormControlLabel,
  Snackbar
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Security as SecurityIcon,
  Public as PublicIcon
} from '@mui/icons-material';
import {
  fetchZones,
  createZone,
  updateZone,
  deleteZone,
  clearError
} from '../../store/zoneSlice';

const ZoneManagement = () => {
  const dispatch = useDispatch();
  
  // Use existing Redux state with safer defaults
  const zonesState = useSelector((state) => state?.zones || {});
  const assetsState = useSelector((state) => state?.assets || {});
  
  const {
    items: zones = [],
    status = 'idle',
    error = null
  } = zonesState;

  const { items: assets = [] } = assetsState;
  
  // Local state
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedZone, setSelectedZone] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  const [formData, setFormData] = useState({
    name: '',
    type: 0
  });
  
  const [formErrors, setFormErrors] = useState({});

  const loading = status === 'loading';

  // Fetch zones on component mount
  useEffect(() => {
    dispatch(fetchZones());
  }, [dispatch]);

  // Clear error on mount or error change
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.name || !formData.name.trim()) {
      errors.name = 'Zone name is required';
    }
    if (formData.name && formData.name.trim().length < 2) {
      errors.name = 'Zone name must be at least 2 characters';
    }
    if (formData.name && formData.name.trim().length > 50) {
      errors.name = 'Zone name must be less than 50 characters';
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

  // Convert string type from API to number for frontend
  const getTypeNumber = (type) => {
    if (typeof type === 'string') {
      return type === 'Restricted' ? 1 : 0;
    }
    return parseInt(type) === 1 ? 1 : 0;
  };

  // Convert number type to string for display
  const getTypeString = (type) => {
    const typeNum = typeof type === 'string' ? getTypeNumber(type) : parseInt(type);
    return typeNum === 1 ? 'Restricted' : 'Unrestricted';
  };

  // Open dialog for create/edit
  const handleOpenDialog = (zone = null) => {
    if (zone) {
      setEditingZone(zone);
      setFormData({
        name: zone.name || '',
        type: getTypeNumber(zone.type)
      });
    } else {
      setEditingZone(null);
      setFormData({
        name: '',
        type: 0
      });
    }
    setFormErrors({});
    setOpen(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpen(false);
    setEditingZone(null);
    setFormData({ name: '', type: 0 });
    setFormErrors({});
  };

  // Show snackbar message
  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  // Handle form submission - FIXED VERSION
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        name: formData.name.trim(),
        type: parseInt(formData.type)
      };

      if (editingZone) {
        await dispatch(updateZone({ 
          zoneId: editingZone.id, 
          zoneData: payload
        })).unwrap();
        showSnackbar('Zone updated successfully!');
      } else {
        await dispatch(createZone(payload)).unwrap();
        showSnackbar('Zone created successfully!');
      }
      
      // Close dialog first
      handleCloseDialog();
      
      // Refresh zones list after successful operation
      await dispatch(fetchZones());
      
    } catch (error) {
      console.error('Failed to save zone:', error);
      
      // Handle specific validation errors
      if (error?.errors) {
        const newErrors = {};
        if (error.errors.Name) {
          newErrors.name = Array.isArray(error.errors.Name) 
            ? error.errors.Name[0] 
            : error.errors.Name;
        }
        if (error.errors['dto.Name']) {
          newErrors.name = Array.isArray(error.errors['dto.Name']) 
            ? error.errors['dto.Name'][0] 
            : error.errors['dto.Name'];
        }
        setFormErrors(newErrors);
      }
      
      const errorMessage = error?.title || error?.message || 'Failed to save zone';
      showSnackbar(errorMessage, 'error');
    }
  };

  // Handle delete - FIXED VERSION
  const handleDelete = async (zoneId) => {
    try {
      await dispatch(deleteZone(zoneId)).unwrap();
      setDeleteConfirm(null);
      showSnackbar('Zone deleted successfully!');
      // Refresh zones list after successful deletion
      await dispatch(fetchZones());
    } catch (error) {
      console.error('Failed to delete zone:', error);
      const errorMessage = error?.title || error?.message || 'Failed to delete zone';
      showSnackbar(errorMessage, 'error');
    }
  };

  // View zone
  const handleView = (zone) => {
    setSelectedZone(zone);
    setViewOpen(true);
  };

  // Get assets count for a zone - SAFER VERSION
  const getAssetsCount = (zoneId) => {
    if (!Array.isArray(assets) || !zoneId) return 0;
    
    return assets.filter(asset => {
      if (!asset) return false;
      return asset.zoneId === zoneId || 
             asset.zone_id === zoneId || 
             asset.id === zoneId;
    }).length;
  };

  // Filter zones - SAFER VERSION
  const filteredZones = Array.isArray(zones) ? zones.filter(zone => {
    if (!zone) return false;
    
    const matchesSearch = !searchTerm || 
      (zone.name && zone.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = filterType === '' || getTypeNumber(zone.type).toString() === filterType;
    
    return matchesSearch && matchesType;
  }) : [];

  // Statistics - SAFER VERSION
  const totalZones = Array.isArray(zones) ? zones.length : 0;
  const restrictedZones = Array.isArray(zones) ? zones.filter(zone => zone && getTypeString(zone.type) === 'Restricted').length : 0;
  const unrestrictedZones = Array.isArray(zones) ? zones.filter(zone => zone && getTypeString(zone.type) === 'Unrestricted').length : 0;
  const zonesWithAssets = Array.isArray(zones) ? zones.filter(zone => zone && getAssetsCount(zone.id) > 0).length : 0;

  // Loading wrapper to prevent black screen
  if (loading && (!zones || zones.length === 0)) {
    return (
      <Box sx={{ 
        bgcolor: '#0f172a', 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <CircularProgress sx={{ color: '#00bcd4' }} />
      </Box>
    );
  }

  // Error boundary wrapper
  if (error && typeof error === 'object' && error.message === 'Network Error') {
    return (
      <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh', p: 3 }}>
        <Alert severity="error">
          Network error occurred. Please check your connection and try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Header */}
      <Typography variant="h4" sx={{ color: 'white', mb: 3 }}>
        Zone Management
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PublicIcon sx={{ color: '#00bcd4', mr: 1 }} />
                <Typography variant="h6" sx={{ color: '#00bcd4' }}>Total Zones</Typography>
              </Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {totalZones}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <SecurityIcon sx={{ color: '#f44336', mr: 1 }} />
                <Typography variant="h6" sx={{ color: '#00bcd4' }}>Restricted</Typography>
              </Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {restrictedZones}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PublicIcon sx={{ color: '#4caf50', mr: 1 }} />
                <Typography variant="h6" sx={{ color: '#00bcd4' }}>Unrestricted</Typography>
              </Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {unrestrictedZones}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ViewIcon sx={{ color: '#ff9800', mr: 1 }} />
                <Typography variant="h6" sx={{ color: '#00bcd4' }}>With Assets</Typography>
              </Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {zonesWithAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search zones..."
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
            <MenuItem value="0">Unrestricted</MenuItem>
            <MenuItem value="1">Restricted</MenuItem>
          </Select>
        </FormControl>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ bgcolor: '#00bcd4', '&:hover': { bgcolor: '#0097a7' } }}
        >
          Add Zone
        </Button>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => dispatch(fetchZones())}
          sx={{ color: '#00bcd4', borderColor: '#00bcd4' }}
        >
          Refresh
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
          {typeof error === 'string' ? error : (error?.title || 'An error occurred')}
        </Alert>
      )}

      {/* Zones Table */}
      <Card sx={{ bgcolor: '#1e293b' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>ID</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Zone Name</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Assets Count</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Created At</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress sx={{ color: '#00bcd4' }} />
                  </TableCell>
                </TableRow>
              ) : filteredZones.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4, color: '#94a3b8' }}>
                    {totalZones === 0 ? 'No zones found. Create your first zone!' : 'No zones match your search criteria'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredZones.map((zone) => (
                  <TableRow key={zone?.id || Math.random()} hover sx={{ '&:hover': { bgcolor: '#2d3748' } }}>
                    <TableCell sx={{ color: 'white' }}>#{zone?.id || 'N/A'}</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {getTypeString(zone?.type) === 'Restricted' ? (
                          <SecurityIcon sx={{ color: '#f44336', mr: 1, fontSize: '1.2rem' }} />
                        ) : (
                          <PublicIcon sx={{ color: '#4caf50', mr: 1, fontSize: '1.2rem' }} />
                        )}
                        {zone?.name || 'Unknown Zone'}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getTypeString(zone?.type)}
                        color={getTypeString(zone?.type) === 'Restricted' ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ color: 'white' }}>
                      <Chip
                        label={getAssetsCount(zone?.id)}
                        sx={{ bgcolor: '#334155', color: 'white' }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>
                      {zone?.createdAt ? new Date(zone.createdAt).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <IconButton
                          size="small"
                          onClick={() => handleView(zone)}
                          sx={{ color: '#00bcd4' }}
                          title="View Details"
                        >
                          <ViewIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(zone)}
                          sx={{ color: '#ff9800' }}
                          title="Edit Zone"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteConfirm(zone)}
                          sx={{ 
                            color: getAssetsCount(zone?.id) > 0 ? '#666' : '#f44336',
                            '&:disabled': { color: '#666' }
                          }}
                          title={getAssetsCount(zone?.id) > 0 ? "Cannot delete zone with assets" : "Delete Zone"}
                          disabled={getAssetsCount(zone?.id) > 0}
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

      {/* Rest of the dialogs remain the same... */}
      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          {editingZone ? 'Edit Zone' : 'Create New Zone'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748', pt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Zone Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={!!formErrors.name}
                helperText={formErrors.name}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: '#1e293b', 
                    color: 'white',
                    '& fieldset': { borderColor: '#334155' },
                    '&:hover fieldset': { borderColor: '#475569' },
                    '&.Mui-focused fieldset': { borderColor: '#00bcd4' }
                  },
                  '& .MuiInputLabel-root': { color: '#00bcd4' },
                  '& .MuiFormHelperText-root': { color: '#f44336' }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.type === 1}
                    onChange={(e) => handleInputChange('type', e.target.checked ? 1 : 0)}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': {
                        color: '#f44336',
                      },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: '#f44336',
                      },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {formData.type === 1 ? (
                      <SecurityIcon sx={{ color: '#f44336', mr: 1 }} />
                    ) : (
                      <PublicIcon sx={{ color: '#4caf50', mr: 1 }} />
                    )}
                    <Typography sx={{ color: 'white' }}>
                      {formData.type === 1 ? 'Restricted Zone' : 'Unrestricted Zone'}
                    </Typography>
                  </Box>
                }
                sx={{ color: 'white', mt: 2 }}
              />
              <Typography variant="body2" sx={{ color: '#94a3b8', mt: 1 }}>
                {formData.type === 1 
                  ? 'Restricted zones require special permissions to access' 
                  : 'Unrestricted zones allow free access to all authorized users'
                }
              </Typography>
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
            disabled={loading}
            sx={{ 
              bgcolor: '#00bcd4', 
              '&:hover': { bgcolor: '#0097a7' },
              '&:disabled': { bgcolor: '#334155', color: '#94a3b8' }
            }}
          >
            {loading ? <CircularProgress size={20} sx={{ color: '#94a3b8' }} /> : (editingZone ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          Zone Details
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748' }}>
          {selectedZone && (
            <Grid container spacing={2} sx={{ pt: 2 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Zone ID</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  #{selectedZone.id}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Zone Name</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedZone.name}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Type</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {getTypeString(selectedZone.type) === 'Restricted' ? (
                    <SecurityIcon sx={{ color: '#f44336', mr: 1 }} />
                  ) : (
                    <PublicIcon sx={{ color: '#4caf50', mr: 1 }} />
                  )}
                  <Chip
                    label={getTypeString(selectedZone.type)}
                    color={getTypeString(selectedZone.type) === 'Restricted' ? 'error' : 'success'}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Assets Count</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {getAssetsCount(selectedZone.id)} assets
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Created At</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedZone.createdAt ? new Date(selectedZone.createdAt).toLocaleString() : 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Updated At</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedZone.updatedAt ? new Date(selectedZone.updatedAt).toLocaleString() : 'N/A'}
                </Typography>
              </Grid>
              {getTypeString(selectedZone.type) === 'Restricted' && (
                <Grid item xs={12}>
                  <Alert severity="warning" sx={{ bgcolor: '#2d3748', color: '#ff9800' }}>
                    <Typography variant="body2">
                      This is a restricted zone. Access requires special permissions and monitoring.
                    </Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748' }}>
          <Button onClick={() => setViewOpen(false)} sx={{ color: '#00bcd4' }}>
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
            Are you sure you want to delete zone "{deleteConfirm?.name}"?
          </Typography>
          {deleteConfirm && getAssetsCount(deleteConfirm.id) > 0 ? (
            <Alert severity="error" sx={{ mt: 2, bgcolor: '#2d3748' }}>
              Cannot delete zone with {getAssetsCount(deleteConfirm.id)} assets. 
              Please move or delete all assets first.
            </Alert>
          ) : (
            <Typography sx={{ color: '#94a3b8', mt: 1 }}>
              This action cannot be undone.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748' }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ color: '#94a3b8' }}>
            Cancel
          </Button>
          <Button
            onClick={() => handleDelete(deleteConfirm?.id)}
            variant="contained"
            color="error"
            disabled={deleteConfirm && getAssetsCount(deleteConfirm.id) > 0}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ZoneManagement;
