import { ticketsService, TicketType } from "@/services/TicketsService";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TicketsState {
  tickets: TicketType[];
  isLoading: boolean;
  error: string | null;
}

const initialState: TicketsState = {
  tickets: [],
  isLoading: false,
  error: null,
};

// Async thunk for fetching tickets
export const fetchTickets = createAsyncThunk(
  "tickets/fetchTickets",
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as any;
      const accessToken = state.auth.accessToken;

      // Debug logging
      console.log("=== TICKETS DEBUG ===");
      console.log("FetchTickets - Auth State:", {
        isAuthenticated: state.auth.isAuthenticated,
        accessToken: accessToken
          ? `${accessToken.substring(0, 20)}...`
          : "null",
        user: state.auth.user,
        fullAuthState: state.auth,
      });
      console.log("Raw accessToken:", accessToken);
      console.log("=== END TICKETS DEBUG ===");

      // Try with access token first, then without if it fails
      try {
        if (accessToken) {
          console.log("Trying to fetch tickets with access token");
          const tickets = await ticketsService.getTickets(accessToken);
          return tickets;
        } else {
          console.log("No access token, trying without authentication");
          const tickets = await ticketsService.getTickets();
          return tickets;
        }
      } catch (authError) {
        console.log(
          "Auth request failed, trying without authentication:",
          authError
        );
        // If authenticated request fails, try without authentication
        const tickets = await ticketsService.getTickets();
        return tickets;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch tickets. Please try again.";
      return rejectWithValue(errorMessage);
    }
  }
);

const ticketsSlice = createSlice({
  name: "tickets",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tickets
      .addCase(fetchTickets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchTickets.fulfilled,
        (state, action: PayloadAction<TicketType[]>) => {
          state.isLoading = false;
          state.tickets = action.payload;
          state.error = null;
        }
      )
      .addCase(fetchTickets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Failed to fetch tickets";
      });
  },
});

export const { clearError } = ticketsSlice.actions;
export default ticketsSlice.reducer;
