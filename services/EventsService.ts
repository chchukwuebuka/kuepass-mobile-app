const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  address?: string;
  start_date: string;
  end_date: string;
  price: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator: {
    id: string;
    username: string;
    email: string;
    banner_url?: string;
    profile_url?: string;
    country?: string;
    currency?: string;
    language?: string;
    active: boolean;
    phone_number?: string;
  };
  customization?: {
    id: string;
    banner_url?: string;
    font: string;
    card_color?: string;
    event: string;
    is_active: boolean;
    created_at: string;
    updated_at?: string;
    marketing_plan?: any;
  };
  merchandise?: any[];
  countdowns?: any[];
}

class EventsService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    // Get the access token from storage or state
    // For now, we'll need to pass it as a parameter or get it from Redux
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
    console.log("Events API Request URL:", url);
    console.log("Events API Request Method:", config.method);
    console.log("Events API Request Headers:", config.headers);

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // Debug logging
      console.log("Events API Response Status:", response.status);
      console.log("Events API Response Data:", data);

      if (!response.ok) {
        throw new Error(
          data.message || data.error || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("Events API Request Error:", error);
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Network error occurred");
    }
  }

  async getEvents(accessToken?: string): Promise<Event[]> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await this.makeRequest<{
      data: Event[];
      success: boolean;
      message: string;
    }>("/events/", {
      method: "GET",
      headers,
    });

    // Extract events from the response data
    return response.data || [];
  }
}

export const eventsService = new EventsService();
