import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import assetReducer from "./assetSlice";
import zoneReducer from "./zoneSlice";
import userReducer from "./userSlice"
import logsReducer from './logsSlice';
import alertsReducer from './alertsSlice';
import analyticsReducer from './analyticsSlice'
import assetPermissionReducer from "./assetPermissionSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        assets: assetReducer,
        zones : zoneReducer,
        users : userReducer,
        logs : logsReducer,
        alerts: alertsReducer,
        analytics: analyticsReducer,
        assetPermissions: assetPermissionReducer,
    },
});

export default store;
