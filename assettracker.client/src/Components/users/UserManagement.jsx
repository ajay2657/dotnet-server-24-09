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
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Stack,
  Chip,
  Snackbar
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import {
  fetchWorkers,
  createUser,
  updateUser,
  deleteUser,
  clearError,
  setSelectedUser
} from '../../store/userSlice';

const UserManagement = () => {
  const dispatch = useDispatch();
  
  // Redux state
  const { 
    workers, 
    loading, 
    error,
    selectedUser 
  } = useSelector((state) => state.users);
  
  // Local state
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    type: 0 // Worker only
  });
  
  const [formErrors, setFormErrors] = useState({});

  // Fetch workers on component mount
  useEffect(() => {
    dispatch(fetchWorkers());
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

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.name || !formData.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!formData.email || !formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    if (!formData.phone || !formData.phone.trim()) {
      errors.phone = 'Phone is required';
    }
    if (!editingUser && (!formData.password || formData.password.length < 6)) {
      errors.password = 'Password must be at least 6 characters';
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
  const handleOpenDialog = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '', // Don't pre-fill password
        type: 0 // Always worker
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        type: 0
      });
    }
    setFormErrors({});
    setOpen(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpen(false);
    setEditingUser(null);
    setFormData({ name: '', email: '', phone: '', password: '', type: 0 });
    setFormErrors({});
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        type: 0 // Always worker
      };
      
      // Only include password if it's provided
      if (!editingUser || formData.password) {
        payload.password = formData.password;
      }

      if (editingUser) {
        await dispatch(updateUser({ 
          userId: editingUser.id, 
          userData: payload 
        })).unwrap();
        showSnackbar('User updated successfully!');
      } else {
        await dispatch(createUser(payload)).unwrap();
        showSnackbar('User created successfully!');
      }
      
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save user:', error);
      showSnackbar(error.message || 'Failed to save user', 'error');
    }
  };

  // Handle delete
  const handleDelete = async (userId) => {
    try {
      await dispatch(deleteUser(userId)).unwrap();
      setDeleteConfirm(null);
      showSnackbar('User deleted successfully!');
    } catch (error) {
      console.error('Failed to delete user:', error);
      showSnackbar('Failed to delete user', 'error');
    }
  };

  // View user
  const handleView = (user) => {
    dispatch(setSelectedUser(user));
    setViewOpen(true);
  };

  // Refresh users
  const handleRefresh = () => {
    dispatch(fetchWorkers());
  };

  // Filter users
  const filteredUsers = workers.filter(user => {
    if (!user) return false;
    return !searchTerm || 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh' }}>
      {/* Header */}
      <Typography variant="h4" sx={{ color: 'white', mb: 3 }}>
        Worker Management
      </Typography>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
          {typeof error === 'string' ? error : 'An error occurred'}
        </Alert>
      )}

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ bgcolor: '#1e293b' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PersonIcon sx={{ color: '#00bcd4', mr: 1 }} />
                <Typography variant="h6" sx={{ color: '#00bcd4' }}>Total Workers</Typography>
              </Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                {workers.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search workers..."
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
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ bgcolor: '#00bcd4', '&:hover': { bgcolor: '#0097a7' } }}
        >
          Add Worker
        </Button>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          sx={{ color: '#00bcd4', borderColor: '#00bcd4' }}
        >
          Refresh
        </Button>
      </Box>

      {/* Users Table */}
      <Card sx={{ bgcolor: '#1e293b' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>ID</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Phone</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ color: '#00bcd4', fontWeight: 'bold' }}>Created At</TableCell>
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
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: '#94a3b8' }}>
                    {workers.length === 0 ? 'No workers found. Create your first worker!' : 'No workers match your search criteria'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} hover sx={{ '&:hover': { bgcolor: '#2d3748' } }}>
                    <TableCell sx={{ color: 'white' }}>#{user.id}</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>{user.name}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{user.email}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{user.phone}</TableCell>
                    <TableCell>
                      <Chip
                        label="Worker"
                        color="primary"
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <IconButton
                          size="small"
                          onClick={() => handleView(user)}
                          sx={{ color: '#00bcd4' }}
                          title="View Details"
                        >
                          <ViewIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(user)}
                          sx={{ color: '#ff9800' }}
                          title="Edit User"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteConfirm(user)}
                          sx={{ color: '#f44336' }}
                          title="Delete User"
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

      {/* Rest of your dialogs remain the same... */}
      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          {editingUser ? 'Edit Worker' : 'Create New Worker'}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748', pt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={!!formErrors.name}
                helperText={formErrors.name}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: '#1e293b', 
                    color: 'white',
                    '& fieldset': { borderColor: '#334155' }
                  },
                  '& .MuiInputLabel-root': { color: '#00bcd4' }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={!!formErrors.email}
                helperText={formErrors.email}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: '#1e293b', 
                    color: 'white',
                    '& fieldset': { borderColor: '#334155' }
                  },
                  '& .MuiInputLabel-root': { color: '#00bcd4' }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                error={!!formErrors.phone}
                helperText={formErrors.phone}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: '#1e293b', 
                    color: 'white',
                    '& fieldset': { borderColor: '#334155' }
                  },
                  '& .MuiInputLabel-root': { color: '#00bcd4' }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={editingUser ? "New Password (leave blank to keep current)" : "Password"}
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                error={!!formErrors.password}
                helperText={formErrors.password}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: '#1e293b', 
                    color: 'white',
                    '& fieldset': { borderColor: '#334155' }
                  },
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
            disabled={loading}
            sx={{ bgcolor: '#00bcd4', '&:hover': { bgcolor: '#0097a7' } }}
          >
            {loading ? <CircularProgress size={20} /> : (editingUser ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: 'white' }}>
          Worker Details
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#2d3748' }}>
          {selectedUser && (
            <Grid container spacing={2} sx={{ pt: 2 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>User ID</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  #{selectedUser.id}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Name</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedUser.name}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Email</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedUser.email}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Phone</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedUser.phone}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Type</Typography>
                <Chip label="Worker" color="primary" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" sx={{ color: '#00bcd4' }}>Created At</Typography>
                <Typography variant="body1" sx={{ color: 'white', mb: 2 }}>
                  {selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleString() : 'N/A'}
                </Typography>
              </Grid>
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
            Are you sure you want to delete worker "{deleteConfirm?.name}"?
          </Typography>
          <Typography sx={{ color: '#94a3b8', mt: 1 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#2d3748' }}>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ color: '#94a3b8' }}>
            Cancel
          </Button>
          <Button
            onClick={() => handleDelete(deleteConfirm?.id)}
            variant="contained"
            color="error"
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Delete'}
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

export default UserManagement;
