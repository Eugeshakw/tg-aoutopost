import { createSlice } from '@reduxjs/toolkit';
import {getTemplates, addTemplate, editTemplate, deleteTemplate } from './tempaltes-operations'

// Создайте срез Redux
const templatesSlice = createSlice({
    name: 'templates',
    initialState: {
        templates: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getTemplates.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(getTemplates.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.templates = action.payload;
            })
            .addCase(getTemplates.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(addTemplate.fulfilled, (state, action) => {
                state.templates.push(action.payload);
            })
            .addCase(deleteTemplate.fulfilled, (state, action) => {
                state.templates = state.templates.filter(template => template.id !== action.payload.id);
            })
            .addCase(editTemplate.fulfilled, (state, action) => {
                const index = state.templates.findIndex(template => template.id === action.payload.id);
                if (index !== -1) {
                    state.templates[index] = action.payload;
                }
            });
    }
});

export const templateReducer = templatesSlice.reducer;