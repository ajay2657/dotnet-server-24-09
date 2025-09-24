import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunks for logs operations
export const fetchAllLogs = createAsyncThunk("logs/fetchAllLogs", async () => {
    const response = await api.get("/Logs");
    return response.data.data || response.data;
});

export const fetchLogsByAssetId = createAsyncThunk(
    "logs/fetchLogsByAssetId",
    async (assetId) => {
        const response = await api.get(`/Logs/asset/${assetId}`);
        return response.data.data || response.data;
    }
);

export const fetchLogsByUserId = createAsyncThunk(
    "logs/fetchLogsByUserId", 
    async (userId) => {
        const response = await api.get(`/Logs/user/${userId}`);
        return response.data.data || response.data;
    }
);

export const fetchLogsByZoneId = createAsyncThunk(
    "logs/fetchLogsByZoneId",
    async (zoneId) => {
        const response = await api.get(`/Logs/zone/${zoneId}`);
        return response.data.data || response.data;
    }
);

export const createLog = createAsyncThunk(
    "logs/createLog",
    async (logData, { rejectWithValue }) => {
        try {
            const response = await api.post("/Logs", logData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateLog = createAsyncThunk(
    "logs/updateLog",
    async ({ logId, logData }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/Logs/${logId}`, logData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteLog = createAsyncThunk(
    "logs/deleteLog",
    async (logId, { rejectWithValue }) => {
        try {
            await api.delete(`/Logs/${logId}`);
            return logId;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const initialState = {
    items: [],
    assetLogs: [],
    userLogs: [],
    zoneLogs: [],
    loading: false,
    assetLogsLoading: false,
    error: null,
    selectedLog: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
};

const logsSlice = createSlice({
    name: "logs",
    initialState,
    reducers: {
        setSelectedLog: (state, action) => {
            state.selectedLog = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        clearAssetLogs: (state) => {
            state.assetLogs = [];
            state.assetLogsLoading = false;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch all logs
            .addCase(fetchAllLogs.pending, (state) => {
                state.loading = true;
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAllLogs.fulfilled, (state, action) => {
                state.loading = false;
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchAllLogs.rejected, (state, action) => {
                state.loading = false;
                state.status = 'failed';
                state.error = action.error.message;
            })

            // Fetch logs by asset ID
            .addCase(fetchLogsByAssetId.pending, (state) => {
                state.assetLogsLoading = true;
                state.error = null;
            })
            .addCase(fetchLogsByAssetId.fulfilled, (state, action) => {
                state.assetLogsLoading = false;
                state.assetLogs = action.payload;
            })
            .addCase(fetchLogsByAssetId.rejected, (state, action) => {
                state.assetLogsLoading = false;
                state.error = action.error.message;
            })

            // Fetch logs by user ID
            .addCase(fetchLogsByUserId.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLogsByUserId.fulfilled, (state, action) => {
                state.loading = false;
                state.userLogs = action.payload;
            })
            .addCase(fetchLogsByUserId.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // Fetch logs by zone ID
            .addCase(fetchLogsByZoneId.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLogsByZoneId.fulfilled, (state, action) => {
                state.loading = false;
                state.zoneLogs = action.payload;
            })
            .addCase(fetchLogsByZoneId.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // Create log
            .addCase(createLog.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createLog.fulfilled, (state, action) => {
                state.loading = false;
                state.items.unshift(action.payload);
            })
            .addCase(createLog.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Update log
            .addCase(updateLog.fulfilled, (state, action) => {
                const index = state.items.findIndex(
                    (log) => log.logId === action.payload.logId
                );
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })

            // Delete log
            .addCase(deleteLog.fulfilled, (state, action) => {
                const logId = action.payload;
                state.items = state.items.filter((log) => log.logId !== logId);
            });
    },
});

export const { setSelectedLog, clearError, clearAssetLogs, setLoading } = logsSlice.actions;
export default logsSlice.reducer;
