import { store } from "@/store";

export interface Attendee {
  id: string;
  event: string;
  user: number;
  email: string;
  name: string;
  phone_number: string;
  registration_date: string;
  responses: any[];
  is_validated: boolean;
  validated_at: string | null;
  ticket_type: string | null;
  payment_status: string;
  ticket_code: string;
}

class RegisteredUsersService {
  private API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

  async getRegisteredUsers(eventId: string): Promise<Attendee[]> {
    try {
      console.log("=== REGISTERED USERS SERVICE DEBUG START ===");
      console.log("RegisteredUsersService: Fetching users for event:", eventId);

      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;
      console.log(
        "RegisteredUsersService: Access token available:",
        !!accessToken
      );

      if (!accessToken) {
        throw new Error("No access token available");
      }

      const url = `${this.API_BASE_URL}/attendees/`;
      console.log("RegisteredUsersService: Making request to:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      console.log("RegisteredUsersService: Response status:", response.status);
      console.log("RegisteredUsersService: Response ok:", response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.log("RegisteredUsersService: Error response:", errorText);
        throw new Error(
          `Failed to fetch attendees: ${response.status}, message: ${errorText}`
        );
      }

      const data = await response.json();
      console.log(
        "RegisteredUsersService: Raw response data length:",
        data ? data.length : "no data"
      );
      console.log(
        "RegisteredUsersService: Raw response data:",
        JSON.stringify(data, null, 2)
      );

      // Filter attendees for this specific event
      const eventAttendees = data.filter(
        (attendee: Attendee) => attendee.event === eventId
      );

      console.log(
        "RegisteredUsersService: Filtered attendees count:",
        eventAttendees.length
      );

      if (eventAttendees.length > 0) {
        console.log(
          "RegisteredUsersService: First filtered attendee:",
          JSON.stringify(eventAttendees[0], null, 2)
        );
      }

      console.log("=== REGISTERED USERS SERVICE DEBUG END ===");
      return eventAttendees;
    } catch (error) {
      console.error(
        "RegisteredUsersService: Error fetching registered users:",
        error
      );
      throw error;
    }
  }
}

export const registeredUsersService = new RegisteredUsersService();
