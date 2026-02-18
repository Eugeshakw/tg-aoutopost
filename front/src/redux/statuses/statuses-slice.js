import { createSlice } from '@reduxjs/toolkit';
import {
  getStatuses,
  addStatus,
  editStatus,
  deleteStatus,
  assignStatusToDialog,
  getDialogById,
  getDialogsByStatus,
  removeStatusFromDialog
} from './statuses-operations'; 

const initialState = {
  statuses: [],
  dialogs: [], 
  status: 'idle',
  error: null,
  chatID: null,
  dialogChatHead: null,
  selectStatus: false,
  statusID: null,
  statusName: [],

};


const statusSlice = createSlice({
  name: 'statuses',
  initialState,
  reducers: {
    updateChatId(state, action) {
      state.chatID = action.payload;
    },
    updateAllChats(state, action){
      state.dialogs = []
      state.statusID = null;
    },
    setStatusID(state, action) {
      state.statusID = action.payload
    }
    

  },
  extraReducers: (builder) => {
    builder
      // Get statuses
      .addCase(getStatuses.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(getStatuses.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.statuses = action.payload;
      })
      .addCase(getStatuses.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // Add status
      .addCase(addStatus.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(addStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.statuses.push(action.payload);
      })
      .addCase(addStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // Edit status
      .addCase(editStatus.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(editStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const index = state.statuses.findIndex(status => status.id === action.payload.id);
        if (index !== -1) {
          state.statuses[index] = action.payload;
        }
      })
      .addCase(editStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // Delete status
      .addCase(deleteStatus.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(deleteStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.statuses = state.statuses.filter(status => status.id !== action.payload.id);
      })
      .addCase(deleteStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // Assign status to dialog
      .addCase(assignStatusToDialog.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(assignStatusToDialog.fulfilled, (state, action) => {
        state.status = 'succeeded';
       
      })
      .addCase(assignStatusToDialog.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;

      })

      // Get dialog by ID
      .addCase(getDialogById.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(getDialogById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // console.log(action.payload);
        state.dialogChatHead = action.payload;
      })
      .addCase(getDialogById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // Get dialogs by status
      .addCase(getDialogsByStatus.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(getDialogsByStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.dialogs = action.payload;
        // console.log(state.dialogs = action.payload);
        state.statusID = action.payload.dialogs[0].status_id;
        const newTitles = action.payload.dialogs.map(dialog => dialog.chat_title);
        state.statusName = Array.from(new Set([...state.statusName, ...newTitles]));


        
        // console.log(state.dialogs = action.payload);
      })
      .addCase(getDialogsByStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  }
});

export const { updateChatId, updateAllChats, setStatusID } = statusSlice.actions;
export const statusReducer = statusSlice.reducer;