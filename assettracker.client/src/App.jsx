import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import { useSelector } from "react-redux";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Login from "./Components/auth/Login";
import Register from './Pages/Register';
import ForgotPassword from './Pages/ForgotPassword';
import LandingPage from './Pages/LandingPage';
import DashboardLayout from "./Components/layout/DashboardLayout";
import DashboardHome from "./Pages/DashboardHome";
import Reports from "./Pages/Reports";
import Settings from "./Pages/Settings"; // Fixed: Import Settings component instead of icon

// Import management components
import AssetManagement from "./Components/assets/AssetManagement";
import ZoneManagement from "./Components/assets/ZoneManagement";
import UserManagement from "./Components/users/UserManagement"; // Added UserManagement import
import AssetPermissionManagement from "./Components/assetPermission/AssetPermissionManagement";

import './App.css';

const theme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: "#00bcd4",
        },
        secondary: {
            main: "#ff9800",
        },
        background: {
            default: "#0f172a",
            paper: "#1e293b",
        },
        text: {
            primary: "#ffffff",
            secondary: "#94a3b8",
        },
    },
});

const PrivateRoute = ({ children }) => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    return children;
};



function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    {/* Protected Dashboard Routes with Nested Routing */}
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <DashboardLayout />
                            </PrivateRoute>
                        }
                    >
                        {/* Nested Routes - these will render in the Outlet */}
                        <Route index element={<DashboardHome />} /> {/* /dashboard */}
                        <Route path="assets" element={<AssetManagement />} /> {/* /dashboard/assets */}
                        <Route path="zones" element={<ZoneManagement />} /> {/* /dashboard/zones */}
                        <Route path="users" element={<UserManagement />} /> {/* /dashboard/users - Added Users route */}
                        <Route path="reports" element={<Reports />} /> {/* /dashboard/reports */}
                        <Route path="settings" element={<Settings />} /> {/* /dashboard/settings */}
                        <Route path="asset-permissions" element={<AssetPermissionManagement />} /> {/* /dashboard/asset-permissions */}
                    </Route>

                    {/* Catch-all route */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </ThemeProvider>
    );
}

export default App;
