const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

export interface TicketType {
  id: string;
  event: string; // Event UUID
  category_name: string;
  category_price: string;
  name: string;
  quantity?: string;
  created_at: string;
  sold_count: number;
  enable_dynamic_pricing: boolean;
  min_price?: string;
  max_price?: string;
}

class TicketsService {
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
    console.log("Tickets API Request URL:", url);
    console.log("Tickets API Request Method:", config.method);
    console.log("Tickets API Request Headers:", config.headers);

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // Debug logging
      console.log("Tickets API Response Status:", response.status);
      console.log("Tickets API Response Data:", data);

      if (!response.ok) {
        throw new Error(
          data.message || data.error || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("Tickets API Request Error:", error);
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Network error occurred");
    }
  }

  async getTickets(accessToken?: string): Promise<TicketType[]> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await this.makeRequest<{
      data: TicketType[];
      success: boolean;
      message: string;
    }>("/tickets/", {
      method: "GET",
      headers,
    });

    // Debug logging for tickets data structure
    console.log("Tickets API Response:", response);
    console.log("Tickets Data:", response.data);

    if (response.data && response.data.length > 0) {
      console.log("First ticket structure:", response.data[0]);
      console.log("Sample ticket quantity:", response.data[0].quantity);
      console.log("Sample ticket sold_count:", response.data[0].sold_count);
    }

    // Extract tickets from the response data
    return response.data || [];
  }
}

export const ticketsService = new TicketsService();
