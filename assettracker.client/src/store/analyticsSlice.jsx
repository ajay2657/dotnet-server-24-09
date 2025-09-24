import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunks for analytics operations
export const fetchDashboardAnalytics = createAsyncThunk(
    "analytics/fetchDashboardAnalytics",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/Analytics/dashboard");
            return response.data.data;
        } catch (error) {
            console.error("Analytics API Error:", error);
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchAssetsByZone = createAsyncThunk(
    "analytics/fetchAssetsByZone",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/Analytics/assets/by-zone");
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchAlertsSummary = createAsyncThunk(
    "analytics/fetchAlertsSummary",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/Analytics/alerts/summary");
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchRecentActivity = createAsyncThunk(
    "analytics/fetchRecentActivity",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/Analytics/activity/recent");
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const initialState = {
    dashboardData: null,
    assetsByZone: [],
    alertsSummary: null,
    recentActivity: [],
    loading: false,
    error: null,
    lastUpdated: null,
};

const analyticsSlice = createSlice({
    name: "analytics",
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearAnalytics: (state) => {
            return initialState;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch dashboard analytics
            .addCase(fetchDashboardAnalytics.pending, (state) => {
                state.loading = true;
                state.error = null;
                console.log("Analytics loading started...");
            })
            .addCase(fetchDashboardAnalytics.fulfilled, (state, action) => {
                state.loading = false;
                state.dashboardData = action.payload;
                state.lastUpdated = new Date().toISOString();
                console.log("Analytics loaded successfully:", action.payload);
            })
            .addCase(fetchDashboardAnalytics.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
                console.error("Analytics loading failed:", action.payload);
            })

            // Fetch assets by zone
            .addCase(fetchAssetsByZone.fulfilled, (state, action) => {
                state.assetsByZone = action.payload;
            })

            // Fetch alerts summary
            .addCase(fetchAlertsSummary.fulfilled, (state, action) => {
                state.alertsSummary = action.payload;
            })

            // Fetch recent activity
            .addCase(fetchRecentActivity.fulfilled, (state, action) => {
                state.recentActivity = action.payload;
            });
    },
});

export const { clearError, clearAnalytics } = analyticsSlice.actions;
export default analyticsSlice.reducer;
