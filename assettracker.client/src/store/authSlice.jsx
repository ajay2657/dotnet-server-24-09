import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const login = createAsyncThunk("auth/login", async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const { token, ...user } = response.data.data;
    localStorage.setItem("token", token);
    return user;
});

export const register = createAsyncThunk("auth/register", async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
});

// Check if there's a token in localStorage
const token = localStorage.getItem("token");

const initialState = {
    user: null,
    loading: false,
    error: null,
    isAuthenticated: !!token, // Set to true if token exists
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            localStorage.removeItem("token");
            state.user = null;
            state.isAuthenticated = false;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(register.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(register.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
