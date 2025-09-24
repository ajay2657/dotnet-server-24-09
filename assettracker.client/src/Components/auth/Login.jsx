import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    Container,
    InputAdornment,
    CircularProgress,
    Fade,
    Slide,
    Divider
} from "@mui/material";
import {
    Email as EmailIcon,
    Lock as LockIcon,
    Login as LoginIcon,
    Security as SecurityIcon,
    PersonAdd as PersonAddIcon
} from "@mui/icons-material";
import { login, clearError } from "../../store/authSlice";

const Login = () => {
    const [credentials, setCredentials] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [shake, setShake] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { loading, error } = useSelector((state) => state.auth);

    // Check for success message from registration
    const registrationMessage = location.state?.message;

    useEffect(() => {
        // Clear any existing errors when component mounts
        dispatch(clearError());
    }, [dispatch]);

    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleInputChange = (field, value) => {
        setCredentials(prev => ({ ...prev, [field]: value }));
        
        // Clear field-specific error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
        
        // Clear global error
        if (error) {
            dispatch(clearError());
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!credentials.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!validateEmail(credentials.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        
        if (!credentials.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        dispatch(clearError());

        if (!validateForm()) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        try {
            await dispatch(login(credentials)).unwrap();
            navigate("/dashboard");
        } catch (err) {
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
                                    Welcome Back
                                </Typography>
                                <Typography 
                                    variant="body2" 
                                    sx={{ 
                                        color: '#94a3b8',
                                        fontSize: { xs: '0.875rem', sm: '1rem' }
                                    }}
                                >
                                    Please sign in to your account
                                </Typography>
                            </Box>

                            {/* Registration Success Message */}
                            {registrationMessage && (
                                <Slide direction="down" in={!!registrationMessage}>
                                    <Alert 
                                        severity="success" 
                                        sx={{ 
                                            mb: 3,
                                            bgcolor: '#1e293b',
                                            color: '#4ade80',
                                            border: '1px solid #4ade80',
                                            '& .MuiAlert-icon': { color: '#4ade80' }
                                        }}
                                    >
                                        {registrationMessage}
                                    </Alert>
                                </Slide>
                            )}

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

                            {/* Login Form */}
                            <Box component="form" onSubmit={handleSubmit}>
                                {/* Email Field */}
                                <TextField
                                    fullWidth
                                    id="email"
                                    name="email"
                                    label="Email Address"
                                    placeholder="Enter your email address"
                                    type="email"
                                    value={credentials.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                    error={!!errors.email}
                                    helperText={errors.email}
                                    autoComplete="email"
                                    autoFocus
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

                                {/* Password Field */}
                                <TextField
                                    fullWidth
                                    id="password"
                                    name="password"
                                    label="Password"
                                    placeholder="Enter your password"
                                    type="password"
                                    value={credentials.password}
                                    onChange={(e) => handleInputChange('password', e.target.value)}
                                    error={!!errors.password}
                                    helperText={errors.password}
                                    autoComplete="current-password"
                                    required
                                    sx={{
                                        mb: 4,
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

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    disabled={loading}
                                    startIcon={!loading && <LoginIcon />}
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
                                            Signing In...
                                        </Box>
                                    ) : (
                                        'Sign In'
                                    )}
                                </Button>

                                {/* Divider */}
                                <Box sx={{ mb: 3 }}>
                                    <Divider sx={{ bgcolor: '#475569' }}>
                                        <Typography variant="body2" sx={{ color: '#94a3b8', px: 2 }}>
                                            OR
                                        </Typography>
                                    </Divider>
                                </Box>

                                {/* Sign Up Button */}
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<PersonAddIcon />}
                                    onClick={() => navigate("/register")}
                                    sx={{
                                        py: 2,
                                        color: '#00bcd4',
                                        borderColor: '#00bcd4',
                                        fontWeight: 'bold',
                                        fontSize: '1rem',
                                        borderRadius: 1,
                                        '&:hover': {
                                            borderColor: '#0097a7',
                                            color: '#0097a7',
                                            bgcolor: 'rgba(0, 188, 212, 0.04)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 5px 15px rgba(0, 188, 212, 0.2)'
                                        },
                                        transition: 'all 0.2s ease-in-out',
                                        mb: 2
                                    }}
                                >
                                    Create New Account
                                </Button>

                                {/* Footer Text */}
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                                        By signing in, you agree to our Terms of Service and Privacy Policy
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Fade>
            </Container>
        </Box>
    );
};

export default Login;
