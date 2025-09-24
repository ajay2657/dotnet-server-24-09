import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunks for user operations
export const fetchUsers = createAsyncThunk("users/fetchUsers", async () => {
    const response = await api.get("/Users");
    return response.data; // Assuming the API returns the array directly
});

export const fetchUserById = createAsyncThunk(
    "users/fetchUserById",
    async (userId) => {
        const response = await api.get(`/Users/${userId}`);
        return response.data;
    }
);

export const createUser = createAsyncThunk(
    "users/createUser",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await api.post("/Users", userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateUser = createAsyncThunk(
    "users/updateUser",
    async ({ userId, userData }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/Users/${userId}`, userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteUser = createAsyncThunk(
    "users/deleteUser",
    async (userId, { rejectWithValue }) => {
        try {
            await api.delete(`/Users/${userId}`);
            return userId;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchWorkers = createAsyncThunk("users/fetchWorkers", async () => {
    const response = await api.get("/Users");
    // Filter only workers (type === 0)
    const workers = response.data.filter(user => user.type === 0);
    return workers;
});

const initialState = {
    items: [],
    workers: [],
    loading: false,
    error: null,
    selectedUser: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
};

const usersSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        setSelectedUser: (state, action) => {
            state.selectedUser = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        clearUsers: (state) => {
            state.items = [];
            state.workers = [];
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch all users
            .addCase(fetchUsers.pending, (state) => {
                state.loading = true;
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.status = 'succeeded';
                state.items = action.payload;
                // Also update workers array
                state.workers = action.payload.filter(user => user.type === 0);
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.loading = false;
                state.status = 'failed';
                state.error = action.error.message;
            })

            // Fetch workers only
            .addCase(fetchWorkers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchWorkers.fulfilled, (state, action) => {
                state.loading = false;
                state.workers = action.payload;
            })
            .addCase(fetchWorkers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // Fetch user by ID
            .addCase(fetchUserById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedUser = action.payload;
            })
            .addCase(fetchUserById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // Create user
            .addCase(createUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createUser.fulfilled, (state, action) => {
                state.loading = false;
                state.items.push(action.payload);
                // If it's a worker, add to workers array too
                if (action.payload.type === 0) {
                    state.workers.push(action.payload);
                }
            })
            .addCase(createUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Update user
            .addCase(updateUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateUser.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.items.findIndex(
                    (user) => user.id === action.payload.id
                );
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
                
                // Update workers array if it's a worker
                if (action.payload.type === 0) {
                    const workerIndex = state.workers.findIndex(
                        (user) => user.id === action.payload.id
                    );
                    if (workerIndex !== -1) {
                        state.workers[workerIndex] = action.payload;
                    }
                }
                
                // Update selected user if it matches
                if (state.selectedUser?.id === action.payload.id) {
                    state.selectedUser = action.payload;
                }
            })
            .addCase(updateUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // Delete user
            .addCase(deleteUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteUser.fulfilled, (state, action) => {
                state.loading = false;
                const userId = action.payload;
                state.items = state.items.filter((user) => user.id !== userId);
                state.workers = state.workers.filter((user) => user.id !== userId);
                
                // Clear selected user if it was deleted
                if (state.selectedUser?.id === userId) {
                    state.selectedUser = null;
                }
            })
            .addCase(deleteUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export const { setSelectedUser, clearError, clearUsers, setLoading } = usersSlice.actions;
export default usersSlice.reducer;
