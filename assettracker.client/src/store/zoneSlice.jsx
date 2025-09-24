// src/store/zoneSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunk for fetching zones
export const fetchZones = createAsyncThunk(
    "zones/fetchZones",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/Zones");
            console.log("Fetched zones:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async thunk for creating a zone
export const createZone = createAsyncThunk(
    "zones/createZone",
    async (zoneData, { rejectWithValue }) => {
        try {
            // API expects a "dto" object with "Name" and "Type" fields
            const payload = {
                
                    Name: zoneData.name,
                    Type: zoneData.type // Send as number: 0 = Unrestricted, 1 = Restricted
                
            };
            const response = await api.post("/Zones", payload);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async thunk for updating a zone
export const updateZone = createAsyncThunk(
    "zones/updateZone",
    async ({ zoneId, zoneData }, { rejectWithValue }) => {
        try {
            // API expects a "dto" object with "Name" and "Type" fields
            const payload = {
                    Name: zoneData.name,
                    Type: zoneData.type // Send as number: 0 = Unrestricted, 1 = Restricted
            
            };
            const response = await api.put(`/Zones/${zoneId}`, payload);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async thunk for deleting a zone
export const deleteZone = createAsyncThunk(
    "zones/deleteZone",
    async (zoneId, { rejectWithValue }) => {
        try {
            await api.delete(`/Zones/${zoneId}`);
            return zoneId;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const zoneSlice = createSlice({
    name: "zones",
    initialState: {
        items: [],
        status: "idle",
        error: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch zones
            .addCase(fetchZones.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchZones.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchZones.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload;
            })
            // Create zone
            .addCase(createZone.pending, (state) => {
                state.error = null;
            })
            .addCase(createZone.fulfilled, (state, action) => {
                state.items.push(action.payload);
                state.status = "succeeded";
            })
            .addCase(createZone.rejected, (state, action) => {
                state.error = action.payload;
                state.status = "failed";
            })
            // Update zone
            .addCase(updateZone.pending, (state) => {
                state.error = null;
            })
            .addCase(updateZone.fulfilled, (state, action) => {
                const index = state.items.findIndex(
                    (zone) => zone.id === action.payload.id
                );
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
                state.status = "succeeded";
            })
            .addCase(updateZone.rejected, (state, action) => {
                state.error = action.payload;
                state.status = "failed";
            })
            // Delete zone
            .addCase(deleteZone.pending, (state) => {
                state.error = null;
            })
            .addCase(deleteZone.fulfilled, (state, action) => {
                state.items = state.items.filter(
                    (zone) => zone.id !== action.payload
                );
                state.status = "succeeded";
            })
            .addCase(deleteZone.rejected, (state, action) => {
                state.error = action.payload;
                state.status = "failed";
            });
    },
});

export const { clearError } = zoneSlice.actions;
export default zoneSlice.reducer;
