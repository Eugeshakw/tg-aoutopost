import { createSlice } from '@reduxjs/toolkit';
import {
    getScheduledJobs,
    createScheduledJob,
    updateScheduledJob,
    deleteScheduledJob,
    toggleScheduledJob,
    getMessageLogs,
    getCustomers
} from './scheduled-operations';

const scheduledSlice = createSlice({
    name: 'scheduled',
    initialState: {
        jobs: [],
        logs: [],
        customers: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Get scheduled jobs
            .addCase(getScheduledJobs.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(getScheduledJobs.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.jobs = action.payload;
            })
            .addCase(getScheduledJobs.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Create scheduled job
            .addCase(createScheduledJob.fulfilled, (state, action) => {
                state.jobs.push(action.payload);
            })
            // Update scheduled job
            .addCase(updateScheduledJob.fulfilled, (state, action) => {
                const index = state.jobs.findIndex(job => job.id === action.payload.id);
                if (index !== -1) {
                    state.jobs[index] = action.payload;
                }
            })
            // Delete scheduled job
            .addCase(deleteScheduledJob.fulfilled, (state, action) => {
                state.jobs = state.jobs.filter(job => job.id !== action.payload.id);
            })
            // Toggle scheduled job
            .addCase(toggleScheduledJob.fulfilled, (state, action) => {
                const index = state.jobs.findIndex(job => job.id === action.payload.id);
                if (index !== -1) {
                    state.jobs[index] = action.payload;
                }
            })
            // Get message logs
            .addCase(getMessageLogs.fulfilled, (state, action) => {
                state.logs = action.payload;
            })
            // Get customers
            .addCase(getCustomers.fulfilled, (state, action) => {
                state.customers = action.payload;
            });
    }
});

export const scheduledReducer = scheduledSlice.reducer;
