import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunks for alerts operations
export const fetchAlerts = createAsyncThunk("alerts/fetchAlerts", async () => {
    const response = await api.get("/Alerts");
    return response.data;
});

export const markAlertAsRead = createAsyncThunk(
    "alerts/markAsRead",
    async (alertId, { rejectWithValue }) => {
        try {
            const response = await api.put(`/Alerts/${alertId}`, {
                status: "READ" // or whatever field indicates read status
            });
            return { alertId, data: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteAlert = createAsyncThunk(
    "alerts/deleteAlert",
    async (alertId, { rejectWithValue }) => {
        try {
            await api.delete(`/Alerts/${alertId}`);
            return alertId;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const initialState = {
    items: [],
    loading: false,
    error: null,
    unreadCount: 0,
    status: 'idle',
};

const alertsSlice = createSlice({
    name: "alerts",
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        markAsReadLocally: (state, action) => {
            const alertId = action.payload;
            const alert = state.items.find(item => item.alertId === alertId);
            if (alert) {
                alert.isRead = true;
                state.unreadCount = Math.max(0, state.unreadCount - 1);
            }
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch alerts
            .addCase(fetchAlerts.pending, (state) => {
                state.loading = true;
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAlerts.fulfilled, (state, action) => {
                state.loading = false;
                state.status = 'succeeded';
                state.items = action.payload.map(alert => ({
                    ...alert,
                    isRead: alert.status === 'READ' || alert.isRead || false
                }));
                state.unreadCount = state.items.filter(alert => !alert.isRead).length;
            })
            .addCase(fetchAlerts.rejected, (state, action) => {
                state.loading = false;
                state.status = 'failed';
                state.error = action.error.message;
            })

            // Mark as read
            .addCase(markAlertAsRead.fulfilled, (state, action) => {
                const { alertId } = action.payload;
                const alert = state.items.find(item => item.alertId === alertId);
                if (alert) {
                    alert.isRead = true;
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
            })

            // Delete alert
            .addCase(deleteAlert.fulfilled, (state, action) => {
                const alertId = action.payload;
                const alertIndex = state.items.findIndex(item => item.alertId === alertId);
                if (alertIndex !== -1) {
                    const wasUnread = !state.items[alertIndex].isRead;
                    state.items.splice(alertIndex, 1);
                    if (wasUnread) {
                        state.unreadCount = Math.max(0, state.unreadCount - 1);
                    }
                }
            });
    },
});

export const { clearError, markAsReadLocally, setLoading } = alertsSlice.actions;
export default alertsSlice.reducer;
