const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

export interface SignUpRequest {
  username: string;
  email: string;
  password: string;
  phone_number?: string;
}

export interface SignInRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    id: number;
    email: string;
    username: string;
    phone_number?: string | null;
    tokens?: {
      access: string;
      refresh: string;
    };
  };
  user?: {
    id: string;
    email: string;
    name: string;
  };
  access?: string; // JWT access token
  refresh?: string; // JWT refresh token
  token?: string; // Legacy token field
  message?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

class AuthService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultHeaders = {
      "Content-Type": "application/json",
    };

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Debug logging
    console.log("API Request URL:", url);
    console.log("API Request Method:", config.method);
    console.log("API Request Headers:", config.headers);
    if (config.body) {
      console.log("API Request Body:", config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // Debug logging
      console.log("API Response Status:", response.status);
      console.log("API Response Data:", data);

      if (!response.ok) {
        throw new Error(
          data.message || data.error || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("API Request Error:", error);
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Network error occurred");
    }
  }

  async signUp(credentials: SignUpRequest): Promise<AuthResponse> {
    // Match the exact API specification from Swagger
    const requestBody = {
      username: credentials.username,
      email: credentials.email,
      password: credentials.password,
      phone_number: credentials.phone_number || null,
    };

    console.log("SignUp Request Body:", requestBody);

    return this.makeRequest<AuthResponse>("/signup/", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });
  }

  async signIn(credentials: SignInRequest): Promise<AuthResponse> {
    // Use the correct login endpoint
    const requestBody = {
      username: credentials.username,
      password: credentials.password,
    };

    console.log("SignIn Request Body:", requestBody);

    const response = await this.makeRequest<AuthResponse>("/login/", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    // Debug logging for token extraction
    console.log("SignIn Response Structure:", {
      hasData: !!response.data,
      hasTokens: !!response.data?.tokens,
      hasAccess: !!response.access,
      hasToken: !!response.token,
      dataKeys: response.data ? Object.keys(response.data) : [],
      responseKeys: Object.keys(response),
    });

    return response;
  }

  async trackEventClick(eventId: string): Promise<void> {
    try {
      await this.makeRequest("/event-clicks/", {
        method: "POST",
        body: JSON.stringify({ eventId }),
      });
    } catch (error) {
      console.error("Failed to track event click:", error);
      // Don't throw error for analytics tracking
    }
  }
}

export const authService = new AuthService();
