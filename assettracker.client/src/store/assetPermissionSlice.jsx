// store/assetPermissionSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Simplified async thunks based on your available endpoints
export const fetchAssetPermissionsByUser = createAsyncThunk(
    "assetPermissions/fetchAssetPermissionsByUser",
    async (userId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/AssetPermissions/user/${userId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchAssetPermissionsByAssetAndUser = createAsyncThunk(
    "assetPermissions/fetchAssetPermissionsByAssetAndUser",
    async ({ assetId, userId }, { rejectWithValue }) => {
        try {
            const response = await api.get(`/AssetPermissions/asset/${assetId}/user/${userId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createAssetPermission = createAsyncThunk(
    "assetPermissions/createAssetPermission",
    async (permissionData, { rejectWithValue }) => {
        try {
            const response = await api.post("/AssetPermissions", permissionData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateAssetPermission = createAsyncThunk(
    "assetPermissions/updateAssetPermission",
    async ({ permissionId, permissionData }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/AssetPermissions/${permissionId}`, permissionData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteAssetPermission = createAsyncThunk(
    "assetPermissions/deleteAssetPermission",
    async (permissionId, { rejectWithValue }) => {
        try {
            await api.delete(`/AssetPermissions/${permissionId}`);
            return permissionId;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const initialState = {
    userPermissions: [],
    assetUserPermission: null,
    loading: false,
    error: null,
    selectedUser: null
};

const assetPermissionSlice = createSlice({
    name: "assetPermissions",
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearPermissions: (state) => {
            state.userPermissions = [];
            state.assetUserPermission = null;
        },
        setSelectedUser: (state, action) => {
            state.selectedUser = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch permissions by user
            .addCase(fetchAssetPermissionsByUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAssetPermissionsByUser.fulfilled, (state, action) => {
                state.loading = false;
                state.userPermissions = action.payload;
            })
            .addCase(fetchAssetPermissionsByUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Fetch permission by asset and user
            .addCase(fetchAssetPermissionsByAssetAndUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAssetPermissionsByAssetAndUser.fulfilled, (state, action) => {
                state.loading = false;
                state.assetUserPermission = action.payload;
            })
            .addCase(fetchAssetPermissionsByAssetAndUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Create asset permission
            .addCase(createAssetPermission.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createAssetPermission.fulfilled, (state, action) => {
                state.loading = false;
                // Don't add to userPermissions here, let the component refresh
            })
            .addCase(createAssetPermission.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Update asset permission
            .addCase(updateAssetPermission.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateAssetPermission.fulfilled, (state, action) => {
                state.loading = false;
                // Don't update userPermissions here, let the component refresh
            })
            .addCase(updateAssetPermission.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Delete asset permission
            .addCase(deleteAssetPermission.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteAssetPermission.fulfilled, (state, action) => {
                state.loading = false;
                // Don't update userPermissions here, let the component refresh
            })
            .addCase(deleteAssetPermission.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export const { 
    clearError, 
    clearPermissions, 
    setSelectedUser
} = assetPermissionSlice.actions;

export default assetPermissionSlice.reducer;
