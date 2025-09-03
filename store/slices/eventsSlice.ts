import { Event, eventsService } from "@/services/EventsService";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface EventsState {
  events: Event[];
  isLoading: boolean;
  error: string | null;
}

const initialState: EventsState = {
  events: [],
  isLoading: false,
  error: null,
};

// Async thunk for fetching events
export const fetchEvents = createAsyncThunk(
  "events/fetchEvents",
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as any;
      const accessToken = state.auth.accessToken;
      const events = await eventsService.getEvents(accessToken);
      return events;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch events. Please try again.";
      return rejectWithValue(errorMessage);
    }
  }
);

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch events
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchEvents.fulfilled,
        (state, action: PayloadAction<Event[]>) => {
          state.isLoading = false;
          state.events = action.payload;
          state.error = null;
        }
      )
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Failed to fetch events";
      });
  },
});

export const { clearError } = eventsSlice.actions;
export default eventsSlice.reducer;
