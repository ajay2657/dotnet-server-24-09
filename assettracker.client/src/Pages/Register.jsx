import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  TextField,
  Button,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Container,
  InputAdornment,
  FormHelperText,
  Fade,
  Slide
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  SupervisorAccount as SupervisorIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import { register, clearError } from '../store/authSlice';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    type: '0',
  });
  
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^\d{10}$/.test(phone);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!validateForm()) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    try {
      await dispatch(register({ 
        ...formData, 
        type: parseInt(formData.type) 
      })).unwrap();
      
      // Success - navigate to login
      navigate('/', { 
        state: { 
          message: 'Registration successful! Please log in with your credentials.' 
        }
      });
    } catch (err) {
      console.error('Registration failed:', err);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh',
        bgcolor: '#0f172a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Container maxWidth="sm">
        <Fade in timeout={800}>
          <Card 
            sx={{ 
              bgcolor: '#1e293b',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              borderRadius: 2,
              border: '1px solid #334155',
              transform: shake ? 'translateX(-10px)' : 'translateX(0)',
              transition: 'transform 0.1s ease-in-out'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Header */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <SecurityIcon 
                  sx={{ 
                    fontSize: 60, 
                    color: '#00bcd4', 
                    mb: 2 
                  }} 
                />
                <Typography 
                  variant="h3" 
                  sx={{ 
                    color: '#00bcd4', 
                    fontWeight: 'bold',
                    mb: 1,
                    fontSize: { xs: '1.8rem', sm: '2.2rem' }
                  }}
                >
                  Asset Location Tracker
                </Typography>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    color: 'white', 
                    mb: 1,
                    fontSize: { xs: '1.2rem', sm: '1.5rem' }
                  }}
                >
                  Create Account
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: '#94a3b8',
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  Please fill this form to create your account
                </Typography>
              </Box>

              {/* Error Alert */}
              {error && (
                <Slide direction="down" in={!!error}>
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: 3,
                      bgcolor: '#1e293b',
                      color: '#f87171',
                      border: '1px solid #f87171',
                      '& .MuiAlert-icon': { color: '#f87171' }
                    }}
                    onClose={() => dispatch(clearError())}
                  >
                    {error}
                  </Alert>
                </Slide>
              )}

              {/* Registration Form */}
              <Box component="form" onSubmit={handleRegister}>
                {/* Full Name */}
                <TextField
                  fullWidth
                  name="name"
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  error={!!errors.name}
                  helperText={errors.name}
                  required
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { 
                        borderColor: errors.name ? '#f87171' : '#475569' 
                      },
                      '&:hover fieldset': { 
                        borderColor: errors.name ? '#f87171' : '#64748b' 
                      },
                      '&.Mui-focused fieldset': { 
                        borderColor: errors.name ? '#f87171' : '#00bcd4' 
                      }
                    },
                    '& .MuiInputLabel-root': { 
                      color: errors.name ? '#f87171' : '#00bcd4' 
                    },
                    '& .MuiFormHelperText-root': { 
                      color: '#f87171' 
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: errors.name ? '#f87171' : '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Email */}
                <TextField
                  fullWidth
                  name="email"
                  type="email"
                  label="Email Address"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  required
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { 
                        borderColor: errors.email ? '#f87171' : '#475569' 
                      },
                      '&:hover fieldset': { 
                        borderColor: errors.email ? '#f87171' : '#64748b' 
                      },
                      '&.Mui-focused fieldset': { 
                        borderColor: errors.email ? '#f87171' : '#00bcd4' 
                      }
                    },
                    '& .MuiInputLabel-root': { 
                      color: errors.email ? '#f87171' : '#00bcd4' 
                    },
                    '& .MuiFormHelperText-root': { 
                      color: '#f87171' 
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: errors.email ? '#f87171' : '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Phone */}
                <TextField
                  fullWidth
                  name="phone"
                  type="tel"
                  label="Phone Number"
                  placeholder="Enter 10-digit phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  error={!!errors.phone}
                  helperText={errors.phone}
                  required
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { 
                        borderColor: errors.phone ? '#f87171' : '#475569' 
                      },
                      '&:hover fieldset': { 
                        borderColor: errors.phone ? '#f87171' : '#64748b' 
                      },
                      '&.Mui-focused fieldset': { 
                        borderColor: errors.phone ? '#f87171' : '#00bcd4' 
                      }
                    },
                    '& .MuiInputLabel-root': { 
                      color: errors.phone ? '#f87171' : '#00bcd4' 
                    },
                    '& .MuiFormHelperText-root': { 
                      color: '#f87171' 
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon sx={{ color: errors.phone ? '#f87171' : '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Password */}
                <TextField
                  fullWidth
                  name="password"
                  type="password"
                  label="Password"
                  placeholder="Enter password (min. 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  required
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { 
                        borderColor: errors.password ? '#f87171' : '#475569' 
                      },
                      '&:hover fieldset': { 
                        borderColor: errors.password ? '#f87171' : '#64748b' 
                      },
                      '&.Mui-focused fieldset': { 
                        borderColor: errors.password ? '#f87171' : '#00bcd4' 
                      }
                    },
                    '& .MuiInputLabel-root': { 
                      color: errors.password ? '#f87171' : '#00bcd4' 
                    },
                    '& .MuiFormHelperText-root': { 
                      color: '#f87171' 
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: errors.password ? '#f87171' : '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Confirm Password */}
                <TextField
                  fullWidth
                  name="confirmPassword"
                  type="password"
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  required
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { 
                        borderColor: errors.confirmPassword ? '#f87171' : '#475569' 
                      },
                      '&:hover fieldset': { 
                        borderColor: errors.confirmPassword ? '#f87171' : '#64748b' 
                      },
                      '&.Mui-focused fieldset': { 
                        borderColor: errors.confirmPassword ? '#f87171' : '#00bcd4' 
                      }
                    },
                    '& .MuiInputLabel-root': { 
                      color: errors.confirmPassword ? '#f87171' : '#00bcd4' 
                    },
                    '& .MuiFormHelperText-root': { 
                      color: '#f87171' 
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: errors.confirmPassword ? '#f87171' : '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {/* User Type */}
                <FormControl 
                  fullWidth 
                  sx={{ 
                    mb: 4,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#2d3748',
                      color: 'white',
                      '& fieldset': { borderColor: '#475569' },
                      '&:hover fieldset': { borderColor: '#64748b' },
                      '&.Mui-focused fieldset': { borderColor: '#00bcd4' }
                    },
                    '& .MuiInputLabel-root': { color: '#00bcd4' },
                    '& .MuiSelect-icon': { color: '#94a3b8' }
                  }}
                >
                  <InputLabel>Account Type</InputLabel>
                  <Select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    label="Account Type"
                    startAdornment={
                      <InputAdornment position="start">
                        <SupervisorIcon sx={{ color: '#94a3b8', mr: 1 }} />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="0">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PersonIcon sx={{ mr: 1, color: '#4caf50' }} />
                        Worker
                      </Box>
                    </MenuItem>
                    <MenuItem value="1">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <SupervisorIcon sx={{ mr: 1, color: '#ff9800' }} />
                        Supervisor
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>

                {/* Submit Button */}
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  sx={{
                    py: 2,
                    bgcolor: '#00bcd4',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    borderRadius: 1,
                    '&:hover': {
                      bgcolor: '#0097a7',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 20px rgba(0, 188, 212, 0.3)'
                    },
                    '&:disabled': {
                      bgcolor: '#334155',
                      color: '#94a3b8'
                    },
                    transition: 'all 0.2s ease-in-out',
                    mb: 3
                  }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                      Creating Account...
                    </Box>
                  ) : (
                    'Create Account'
                  )}
                </Button>

                {/* Login Link */}
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                    Already have an account?{' '}
                    <Button
                      variant="text"
                      onClick={() => navigate('/')}
                      sx={{
                        color: '#00bcd4',
                        textTransform: 'none',
                        p: 0,
                        minWidth: 'auto',
                        '&:hover': {
                          bgcolor: 'transparent',
                          color: '#0097a7',
                          textDecoration: 'underline'
                        }
                      }}
                    >
                      Sign in here
                    </Button>
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Container>
    </Box>
  );
}

export default Register;
