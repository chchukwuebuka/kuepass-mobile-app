import { AuthResponse, authService } from "@/services/AuthService";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface User {
  id: string | number;
  email: string;
  name?: string;
  username?: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Async thunk for sign in using real API
export const signIn = createAsyncThunk(
  "auth/signIn",
  async (
    { username, password }: { username: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response: AuthResponse = await authService.signIn({
        username,
        password,
      });

      if (response.success && (response.data || response.user)) {
        // Handle the actual API response format
        if (response.data) {
          return {
            user: {
              id: response.data.id,
              email: response.data.email,
              username: response.data.username,
            },
            accessToken: response.data.tokens?.access || response.access || "",
          };
        }
        // Fallback for other response formats
        if (response.user) {
          return {
            user: response.user,
            accessToken: response.access || "",
          };
        }
      }
      return rejectWithValue(response.message || "Sign in failed");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sign in failed. Please check your credentials.";
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for sign up using real API
export const signUp = createAsyncThunk(
  "auth/signUp",
  async (
    {
      username,
      email,
      password,
      phone_number,
    }: {
      username: string;
      email: string;
      password: string;
      phone_number?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response: AuthResponse = await authService.signUp({
        username,
        email,
        password,
        phone_number,
      });

      if (response.success && (response.data || response.user)) {
        // Handle the actual API response format
        if (response.data) {
          return {
            user: {
              id: response.data.id,
              email: response.data.email,
              username: response.data.username,
            },
            accessToken: response.data.tokens?.access || response.access || "",
          };
        }
        // Fallback for other response formats
        if (response.user) {
          return {
            user: response.user,
            accessToken: response.access || "",
          };
        }
      }
      return rejectWithValue(response.message || "Sign up failed");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sign up failed. Please try again.";
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for sign out
export const signOut = createAsyncThunk(
  "auth/signOut",
  async (_, { rejectWithValue }) => {
    try {
      // TODO: Add any cleanup logic here (e.g., clearing tokens)
      await new Promise((resolve) => setTimeout(resolve, 500));
      return null;
    } catch (error) {
      return rejectWithValue("Sign out failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Temporary bypass for development - remove when implementing real auth
    bypassAuth: (state) => {
      const mockUser: User = {
        id: "1",
        email: "dev@example.com",
        name: "Developer",
      };
      state.user = mockUser;
      state.isAuthenticated = true;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Sign in
      .addCase(signIn.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action: PayloadAction<AuthResult>) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;

        // Debug logging
        console.log("AuthSlice - SignIn Fulfilled:", {
          user: action.payload.user,
          accessToken: action.payload.accessToken
            ? `${action.payload.accessToken.substring(0, 20)}...`
            : "null",
          isAuthenticated: true,
        });
      })
      .addCase(signIn.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Sign in failed";
      })
      // Sign up
      .addCase(signUp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action: PayloadAction<AuthResult>) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;

        // Debug logging
        console.log("AuthSlice - SignUp Fulfilled:", {
          user: action.payload.user,
          accessToken: action.payload.accessToken
            ? `${action.payload.accessToken.substring(0, 20)}...`
            : "null",
          isAuthenticated: true,
        });
      })
      .addCase(signUp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Sign up failed";
      })
      // Sign out
      .addCase(signOut.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Sign out failed";
      });
  },
});

export const { bypassAuth, clearError } = authSlice.actions;
export default authSlice.reducer;
