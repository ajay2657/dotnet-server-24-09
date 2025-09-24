// components/assetPermission/AssetPermissionManagement.jsx
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
  TextField
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  CheckCircle as CheckIcon,
  Cancel as NoAccessIcon
} from '@mui/icons-material';

// Import your slice actions
import {
  fetchAssetPermissionsByUser,
  createAssetPermission,
  updateAssetPermission,
  deleteAssetPermission,
  clearError,
  clearPermissions
} from '../../store/assetPermissionSlice';

// Import other related slices
import { fetchWorkers } from '../../store/userSlice';
import { fetchAssets } from '../../store/assetSlice';

const AssetPermissionManagement = () => {
  const dispatch = useDispatch();
  
  // Redux state
  const { 
    userPermissions,
    loading, 
    error
  } = useSelector((state) => state.assetPermissions);
  
  const { workers } = useSelector((state) => state.users);
  const { items: assets } = useSelector((state) => state.assets);
  const { user: currentUser } = useSelector((state) => state.auth);
  
  // Local state
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingRows, setEditingRows] = useState(new Set());
  const [editData, setEditData] = useState({});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Fetch initial data
  useEffect(() => {
    dispatch(fetchWorkers());
    dispatch(fetchAssets());
  }, [dispatch]);

  // Clear permissions when component unmounts or user changes
  useEffect(() => {
    return () => {
      dispatch(clearPermissions());
    };
  }, [dispatch]);

  // Clear error when it changes
  useEffect(() => {
    if (error) {
      showSnackbar(typeof error === 'string' ? error : 'An error occurred', 'error');
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Show snackbar message
  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  // Handle user selection
  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setEditingRows(new Set());
    setEditData({});
    
    if (user) {
      dispatch(fetchAssetPermissionsByUser(user.id));
    } else {
      dispatch(clearPermissions());
    }
  };

  // Create a combined data structure for assets with their permissions
  const getAssetsWithPermissions = () => {
    if (!assets || !selectedUser) return [];

    return assets.map(asset => {
      // Find existing permission for this asset and user
      const existingPermission = userPermissions.find(
        permission => permission.asset_id === asset.id
      );

      return {
        asset,
        permission: existingPermission,
        hasAccess: !!existingPermission
      };
    });
  };

  // Start editing a row
  const startEditing = (assetId, currentPermission) => {
    setEditingRows(prev => new Set(prev).add(assetId));
    setEditData(prev => ({
      ...prev,
      [assetId]: {
        can_view: currentPermission?.can_view ?? true,
        can_update: currentPermission?.can_update ?? false,
        can_delete: currentPermission?.can_delete ?? false
      }
    }));
  };

  // Cancel editing
  const cancelEditing = (assetId) => {
    setEditingRows(prev => {
      const newSet = new Set(prev);
      newSet.delete(assetId);
      return newSet;
    });
    setEditData(prev => {
      const newData = { ...prev };
      delete newData[assetId];
      return newData;
    });
  };

  // Handle permission change
  const handlePermissionChange = (assetId, field, value) => {
    setEditData(prev => ({
      ...prev,
      [assetId]: {
        ...prev[assetId],
        [field]: value
      }
    }));
  };

  // Save permissions (create or update)
  const savePermissions = async (assetId, existingPermission) => {
    if (!selectedUser || !editData[assetId]) return;

    const permissionData = {
      asset_id: assetId,
      user_id: selectedUser.id,
      can_view: editData[assetId].can_view,
      can_update: editData[assetId].can_update,
      can_delete: editData[assetId].can_delete,
      created_by: currentUser?.id || 1
    };

    try {
      if (existingPermission) {
        // Update existing permission
        await dispatch(updateAssetPermission({ 
          permissionId: existingPermission.permission_id, 
          permissionData 
        })).unwrap();
        showSnackbar('Permission updated successfully!');
      } else {
        // Create new permission
        await dispatch(createAssetPermission(permissionData)).unwrap();
        showSnackbar('Permission created successfully!');
      }
      
      // Stop editing this row
      cancelEditing(assetId);
      
      // Refresh the user permissions
      dispatch(fetchAssetPermissionsByUser(selectedUser.id));
      
    } catch (error) {
      console.error('Failed to save permission:', error);
      showSnackbar(error.message || 'Failed to save permission', 'error');
    }
  };

  // Delete permission
  const handleDelete = async (permissionId) => {
    try {
      await dispatch(deleteAssetPermission(permissionId)).unwrap();
      setDeleteConfirm(null);
      showSnackbar('Permission deleted successfully!');
      
      // Refresh the user permissions
      if (selectedUser) {
        dispatch(fetchAssetPermissionsByUser(selectedUser.id));
      }
    } catch (error) {
      console.error('Failed to delete permission:', error);
      showSnackbar('Failed to delete permission', 'error');
    }
  };

  // Refresh data
  const handleRefresh = () => {
    if (selectedUser) {
      dispatch(fetchAssetPermissionsByUser(selectedUser.id));
    }
    dispatch(fetchAssets());
    dispatch(fetchWorkers());
  };

  const assetsWithPermissions = getAssetsWithPermissions();

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Header */}
      <Typography variant="h4" sx={{ color: 'white', mb: 3 }}>
        Asset Permission Management
      </Typography>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
          {typeof error === 'string' ? error : 'An error occurred'}
        </Alert>
      )}

      {/* User Selection Section */}
      <Card sx={{ bgcolor: '#1e293b', mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2 }}>
            Step 1: Select a Worker
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={workers}
                getOptionLabel={(option) => option.name || ''}
                value={selectedUser}
                onChange={(event, value) => handleUserSelect(value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Select a worker to manage permissions"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#2d3748',
                        color: 'white',
                        '& fieldset': { borderColor: '#334155' },
                        '& input': { color: 'white' }
                      }
                    }}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: <PersonIcon sx={{ color: '#94a3b8', mr: 1 }} />
                    }}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} md={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                sx={{ color: '#00bcd4', borderColor: '#00bcd4' }}
              >
                Refresh
              </Button>
            </Grid>

            {selectedUser && (
              <Grid item xs={12} md={6}>
                <Card sx={{ bgcolor: '#2d3748', p: 2 }}>
                  <Typography variant="body2" sx={{ color: '#00bcd4' }}>
                    Selected Worker: <strong>{selectedUser.name}</strong>
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    Email: {selectedUser.email} | Phone: {selectedUser.phone}
                  </Typography>
                </Card>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics - only show when user is selected */}
      {selectedUser && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#1e293b' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#00bcd4', mb: 1 }}>Total Assets</Typography>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {assets.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#1e293b' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#4caf50', mb: 1 }}>With Access</Typography>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {assetsWithPermissions.filter(item => item.hasAccess).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#1e293b' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#f44336', mb: 1 }}>Full Access</Typography>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {assetsWithPermissions.filter(item => item.permission?.can_delete).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#1e293b' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#ff9800', mb: 1 }}>Read & Write</Typography>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {assetsWithPermissions.filter(item => item.permission?.can_update && !item.permission?.can_delete).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Assets Table - Step 2 */}
      {selectedUser ? (
        <Card sx={{ bgcolor: '#1e293b' }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: '#00bcd4', mb: 2 }}>
              Step 2: Manage Asset Permissions for {selectedUser.name}
            </Typography>
            
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress sx={{ color: '#00bcd4' }} />
                <Typography sx={{ color: 'white', ml: 2 }}>Loading permissions...</Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Asset ID</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Asset Name</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Asset Type</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Can View</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Can Update</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Can Delete</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Status</TableCell>
                      <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assetsWithPermissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4, color: '#94a3b8' }}>
                          No assets found. Please check if assets are loaded.
                        </TableCell>
                      </TableRow>
                    ) : (
                      assetsWithPermissions.map(({ asset, permission, hasAccess }) => {
                        const isEditing = editingRows.has(asset.id);
                        const currentData = editData[asset.id] || {
                          can_view: permission?.can_view ?? false,
                          can_update: permission?.can_update ?? false,
                          can_delete: permission?.can_delete ?? false
                        };

                        return (
                          <TableRow key={asset.id} hover sx={{ '&:hover': { bgcolor: '#2d3748' } }}>
                            <TableCell sx={{ color: 'white' }}>#{asset.id}</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>{asset.name}</TableCell>
                            <TableCell sx={{ color: 'white' }}>{asset.type || 'N/A'}</TableCell>
                            
                            {/* Can View */}
                            <TableCell>
                              {isEditing ? (
                                <Switch
                                  checked={currentData.can_view}
                                  onChange={(e) => handlePermissionChange(asset.id, 'can_view', e.target.checked)}
                                  sx={{ 
                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#4caf50' },
                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#4caf50' }
                                  }}
                                />
                              ) : (
                                permission?.can_view ? (
                                  <CheckIcon sx={{ color: '#4caf50' }} />
                                ) : (
                                  <NoAccessIcon sx={{ color: '#f44336' }} />
                                )
                              )}
                            </TableCell>

                            {/* Can Update */}
                            <TableCell>
                              {isEditing ? (
                                <Switch
                                  checked={currentData.can_update}
                                  onChange={(e) => handlePermissionChange(asset.id, 'can_update', e.target.checked)}
                                  sx={{ 
                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#ff9800' },
                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#ff9800' }
                                  }}
                                />
                              ) : (
                                permission?.can_update ? (
                                  <CheckIcon sx={{ color: '#4caf50' }} />
                                ) : (
                                  <NoAccessIcon sx={{ color: '#f44336' }} />
                                )
                              )}
                            </TableCell>

                            {/* Can Delete */}
                            <TableCell>
                              {isEditing ? (
                                <Switch
                                  checked={currentData.can_delete}
                                  onChange={(e) => handlePermissionChange(asset.id, 'can_delete', e.target.checked)}
                                  sx={{ 
                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#f44336' },
                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#f44336' }
                                  }}
                                />
                              ) : (
                                permission?.can_delete ? (
                                  <CheckIcon sx={{ color: '#4caf50' }} />
                                ) : (
                                  <NoAccessIcon sx={{ color: '#f44336' }} />
                                )
                              )}
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              {hasAccess ? (
                                <Chip
                                  label={
                                    permission.can_delete ? 'Full Access' :
                                    permission.can_update ? 'Read & Write' :
                                    permission.can_view ? 'Read Only' : 'No Access'
                                  }
                                  color={
                                    permission.can_delete ? 'error' :
                                    permission.can_update ? 'warning' :
                                    permission.can_view ? 'info' : 'default'
                                  }
                                  size="small"
                                />
                              ) : (
                                <Chip label="No Access" color="default" size="small" />
                              )}
                            </TableCell>

                            {/* Actions */}
                            <TableCell>
                              {isEditing ? (
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => savePermissions(asset.id, permission)}
                                    sx={{ color: '#4caf50' }}
                                    title="Save Changes"
                                    disabled={loading}
                                  >
                                    <SaveIcon />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => cancelEditing(asset.id)}
                                    sx={{ color: '#94a3b8' }}
                                    title="Cancel Changes"
                                  >
                                    <CancelIcon />
                                  </IconButton>
                                </Box>
                              ) : (
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => startEditing(asset.id, permission)}
                                    sx={{ color: '#00bcd4' }}
                                    title={hasAccess ? "Edit Permission" : "Grant Access"}
                                  >
                                    <EditIcon />
                                  </IconButton>
                                  {hasAccess && (
                                    <IconButton
                                      size="small"
                                      onClick={() => setDeleteConfirm(permission)}
                                      sx={{ color: '#f44336' }}
                                      title="Remove Access"
                                    >
                                      <DeleteIcon />
                                    </IconButton>
                                  )}
                                </Box>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ bgcolor: '#1e293b' }}>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <PersonIcon sx={{ fontSize: 80, color: '#334155', mb: 2 }} />
            <Typography variant="h5" sx={{ color: '#94a3b8', mb: 1 }}>
              No Worker Selected
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b' }}>
              Please select a worker from the dropdown above to manage their asset permissions.
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          Confirm Remove Access
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748' }}>
          <Typography sx={{ color: 'white', pt: 2 }}>
            Are you sure you want to remove {selectedUser?.name}'s access to this asset?
          </Typography>
          <Typography sx={{ color: '#94a3b8', mt: 2 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748' }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ color: '#94a3b8' }}>
            Cancel
          </Button>
          <Button
            onClick={() => handleDelete(deleteConfirm?.permission_id)}
            variant="contained"
            color="error"
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Remove Access'}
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

export default AssetPermissionManagement;
