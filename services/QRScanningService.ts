// const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

// export interface QRScanRequest {
//   qr_data: string;
// }

// export interface QRScanResponse {
//   success: boolean;
//   message: string;
//   data?: {
//     attendee: {
//       id: string;
//       name: string;
//       email: string;
//       is_validated: boolean;
//       validated_at: string;
//       ticket_code: string;
//     };
//     validation_time: string;
//     scanned_by: string;
//   };
//   error?: string;
// }

// class QRScanningService {
//   private static instance: QRScanningService;

//   private constructor() {}

//   public static getInstance(): QRScanningService {
//     if (!QRScanningService.instance) {
//       QRScanningService.instance = new QRScanningService();
//     }
//     return QRScanningService.instance;
//   }

//   private async makeRequest<T>(
//     endpoint: string,
//     options: RequestInit = {}
//   ): Promise<T> {
//     const url = `${API_BASE_URL}${endpoint}`;

//     const defaultHeaders = {
//       "Content-Type": "application/json",
//     };

//     const config: RequestInit = {
//       ...options,
//       headers: {
//         ...defaultHeaders,
//         ...options.headers,
//       },
//     };

//     // Debug logging
//     console.log("QR Scanning API Request URL:", url);
//     console.log("QR Scanning API Request Method:", config.method);
//     console.log("QR Scanning API Request Headers:", config.headers);
//     if (config.body) {
//       console.log("QR Scanning API Request Body:", config.body);
//     }

//     try {
//       const response = await fetch(url, config);

//       // Debug logging
//       console.log("QR Scanning API Response Status:", response.status);
//       console.log("QR Scanning API Response Headers:", response.headers);

//       // Check if response is JSON
//       const contentType = response.headers.get("content-type");
//       console.log("Content-Type:", contentType);

//       if (!contentType || !contentType.includes("application/json")) {
//         // If not JSON, get the text response for debugging
//         const textResponse = await response.text();
//         console.log("Non-JSON Response:", textResponse);
//         throw new Error(
//           `Expected JSON but got ${contentType}. Response: ${textResponse.substring(
//             0,
//             200
//           )}...`
//         );
//       }

//       const data = await response.json();
//       console.log("QR Scanning API Response Data:", data);

//       if (!response.ok) {
//         throw new Error(
//           data.message || data.error || `HTTP error! status: ${response.status}`
//         );
//       }

//       return data;
//     } catch (error) {
//       console.error("QR Scanning API Request Error:", error);
//       if (error instanceof Error) {
//         throw new Error(error.message);
//       }
//       throw new Error("Network error occurred");
//     }
//   }

//   public async scanQRCode(
//     qrData: string,
//     accessToken?: string,
//     eventId?: string
//   ): Promise<QRScanResponse> {
//     try {
//       // Debug: Log the QR code data being scanned
//       console.log("QR Code Scan Debug:", {
//         qrData: qrData,
//         eventId: eventId,
//         qrDataLength: qrData.length,
//         qrDataType: typeof qrData,
//       });

//       const headers: Record<string, string> = {
//         "Content-Type": "application/json",
//       };

//       if (accessToken) {
//         headers["Authorization"] = `Bearer ${accessToken}`;
//       }

//       // First, try the original scan-qr-code endpoint
//       try {
//         const requestBody: any = {
//           qr_data: qrData,
//         };

//         // Add event ID if provided
//         if (eventId) {
//           requestBody.event_id = eventId;
//         }

//         const response = await this.makeRequest<QRScanResponse>(
//           "/scan-qr-code/",
//           {
//             method: "POST",
//             headers,
//             body: JSON.stringify(requestBody),
//           }
//         );

//         return response;
//       } catch (scanError) {
//         console.log(
//           "Scan QR code endpoint failed, trying alternative approach:",
//           scanError
//         );

//         // Fallback: Find attendee by ticket code and validate using the validation endpoint
//         return await this.validateByTicketCode(qrData, accessToken, eventId);
//       }
//     } catch (error) {
//       console.error("Error scanning QR code:", error);
//       return {
//         success: false,
//         message:
//           error instanceof Error ? error.message : "Network error occurred",
//         error:
//           error instanceof Error ? error.message : "Network error occurred",
//       };
//     }
//   }

//   private async validateByTicketCode(
//     ticketCode: string,
//     accessToken?: string,
//     eventId?: string
//   ): Promise<QRScanResponse> {
//     try {
//       const headers: Record<string, string> = {
//         "Content-Type": "application/json",
//       };

//       if (accessToken) {
//         headers["Authorization"] = `Bearer ${accessToken}`;
//       }

//       // First, get all attendees for the event
//       const attendeesResponse = await this.makeRequest<any[]>("/attendees/", {
//         method: "GET",
//         headers,
//       });

//       if (!attendeesResponse || !Array.isArray(attendeesResponse)) {
//         return {
//           success: false,
//           message: "Failed to fetch attendees",
//           error: "Invalid response format from attendees endpoint",
//         };
//       }

//       // Check if the QR code is a URL with attendeeId parameter
//       let attendeeId: string | null = null;
//       if (ticketCode.includes("checkin") && ticketCode.includes("attendeeId")) {
//         try {
//           const url = new URL(ticketCode);
//           attendeeId = url.searchParams.get("attendeeId");
//           console.log("Extracted attendeeId from URL:", attendeeId);
//         } catch (e) {
//           console.log("Failed to parse URL:", e);
//         }
//       }

//       // Debug: Log what we're looking for
//       console.log("QR Scanning Debug:", {
//         scannedTicketCode: ticketCode,
//         extractedAttendeeId: attendeeId,
//         currentEventId: eventId,
//         ticketCodeLength: ticketCode.length,
//         ticketCodeType: typeof ticketCode,
//         availableTicketCodes: attendeesResponse
//           .filter((a) => a.event === eventId)
//           .map((a) => ({
//             name: a.name,
//             ticket_code: a.ticket_code,
//             is_validated: a.is_validated,
//             id: a.id,
//           })),
//         // Check if the scanned code matches any ticket code (case-insensitive)
//         exactMatches: attendeesResponse
//           .filter((a) => a.event === eventId)
//           .filter(
//             (a) => a.ticket_code.toLowerCase() === ticketCode.toLowerCase()
//           ),
//         // Check if the scanned code contains any ticket code
//         containsMatches: attendeesResponse
//           .filter((a) => a.event === eventId)
//           .filter((a) =>
//             ticketCode.toLowerCase().includes(a.ticket_code.toLowerCase())
//           ),
//       });

//       // Find the attendee - prioritize attendeeId if available
//       let attendee = null;

//       // First, try to find by attendeeId if we extracted one from URL
//       if (attendeeId) {
//         attendee = attendeesResponse.find(
//           (a) => a.id === attendeeId && a.event === eventId
//         );
//         if (attendee) {
//           console.log("Found attendee by attendeeId:", attendee.name);
//         }
//       }

//       // If not found by attendeeId, try ticket code matching
//       if (!attendee) {
//         attendee = attendeesResponse.find(
//           (a) => a.ticket_code === ticketCode && a.event === eventId
//         );
//       }

//       // If exact match not found, try case-insensitive match
//       if (!attendee) {
//         attendee = attendeesResponse.find(
//           (a) =>
//             a.ticket_code.toLowerCase() === ticketCode.toLowerCase() &&
//             a.event === eventId
//         );
//       }

//       // If still not found, try to extract ticket code from URL or JSON
//       if (!attendee) {
//         // Try to extract ticket code from URL parameters
//         if (
//           ticketCode.includes("ticket=") ||
//           ticketCode.includes("ticket_code=")
//         ) {
//           const urlParams = new URLSearchParams(ticketCode.split("?")[1] || "");
//           const extractedTicket =
//             urlParams.get("ticket") || urlParams.get("ticket_code");
//           if (extractedTicket) {
//             attendee = attendeesResponse.find(
//               (a) => a.ticket_code === extractedTicket && a.event === eventId
//             );
//           }
//         }

//         // Try to parse as JSON
//         if (
//           !attendee &&
//           (ticketCode.startsWith("{") || ticketCode.startsWith("["))
//         ) {
//           try {
//             const jsonData = JSON.parse(ticketCode);
//             const jsonTicketCode =
//               jsonData.ticket_code || jsonData.ticket || jsonData.code;
//             if (jsonTicketCode) {
//               attendee = attendeesResponse.find(
//                 (a) => a.ticket_code === jsonTicketCode && a.event === eventId
//               );
//             }
//           } catch (e) {
//             console.log("Failed to parse QR data as JSON:", e);
//           }
//         }
//       }

//       if (!attendee) {
//         // Check if ticket exists in other events
//         const ticketInOtherEvents = attendeesResponse.filter(
//           (a) => a.ticket_code === ticketCode && a.event !== eventId
//         );

//         if (ticketInOtherEvents.length > 0) {
//           console.log("Ticket found in other events:", ticketInOtherEvents);
//           return {
//             success: false,
//             message: `Ticket ${ticketCode} belongs to a different event`,
//             error: "Ticket belongs to different event",
//           };
//         }

//         return {
//           success: false,
//           message: attendeeId
//             ? `Attendee with ID "${attendeeId}" not found for this event`
//             : `Ticket code "${ticketCode}" not found for this event`,
//           error: "Attendee not found",
//         };
//       }

//       // Check if attendee is already validated
//       if (attendee.is_validated) {
//         console.log("Attendee is already validated - RETURNING EARLY:", {
//           name: attendee.name,
//           validated_at: attendee.validated_at,
//           ticket_code: attendee.ticket_code,
//           attendeeId: attendee.id,
//         });

//         return {
//           success: true,
//           message: `${attendee.name} is already validated`,
//           data: {
//             attendee: {
//               id: attendee.id,
//               name: attendee.name,
//               email: attendee.email,
//               is_validated: true,
//               validated_at: attendee.validated_at || new Date().toISOString(),
//               ticket_code: attendee.ticket_code,
//             },
//             validation_time: attendee.validated_at || new Date().toISOString(),
//             scanned_by: "QR Scanner",
//           },
//         };
//       }

//       console.log(
//         "Attendee is NOT validated, proceeding with validation API call for:",
//         attendee.name
//       );

//       // Validate the attendee using the validation endpoint
//       const validationResponse = await this.makeRequest<QRScanResponse>(
//         `/attendees/${attendee.id}/validate/`,
//         {
//           method: "POST",
//           headers,
//           body: JSON.stringify({
//             eventId: eventId,
//             deviceId: "qr-scanner",
//           }),
//         }
//       );

//       // Transform the response to match QRScanResponse format
//       if (validationResponse.success) {
//         return {
//           success: true,
//           message: "Attendee validated successfully",
//           data: {
//             attendee: {
//               id: attendee.id,
//               name: attendee.name,
//               email: attendee.email,
//               is_validated: true,
//               validated_at: new Date().toISOString(),
//               ticket_code: attendee.ticket_code,
//             },
//             validation_time: new Date().toISOString(),
//             scanned_by: "QR Scanner",
//           },
//         };
//       } else {
//         return {
//           success: false,
//           message: validationResponse.message || "Validation failed",
//           error: validationResponse.error || "Validation failed",
//         };
//       }
//     } catch (error) {
//       console.error("Error validating by ticket code:", error);
//       return {
//         success: false,
//         message: "Failed to validate ticket",
//         error:
//           error instanceof Error ? error.message : "Network error occurred",
//       };
//     }
//   }

//   // Helper method to parse QR code data and extract attendee/event IDs
//   public parseQRData(
//     qrData: string
//   ): { attendeeId?: string; eventId?: string } | null {
//     try {
//       // Check if it's a URL format like: https://your-frontend.com/checkin?attendeeId=123&eventId=456
//       if (qrData.includes("checkin") && qrData.includes("attendeeId")) {
//         const url = new URL(qrData);
//         const attendeeId = url.searchParams.get("attendeeId");
//         const eventId = url.searchParams.get("eventId");

//         return {
//           attendeeId: attendeeId || undefined,
//           eventId: eventId || undefined,
//         };
//       }

//       // Check if it's a direct attendee ID
//       if (qrData.length > 10 && qrData.includes("-")) {
//         // Likely a UUID format
//         return {
//           attendeeId: qrData,
//         };
//       }

//       // Check if it's a ticket code
//       if (qrData.length >= 6) {
//         return {
//           attendeeId: qrData, // Treat as ticket code
//         };
//       }

//       return null;
//     } catch (error) {
//       console.error("Error parsing QR data:", error);
//       return null;
//     }
//   }
// }

// export default QRScanningService;


// src/services/QRScanningService.ts

const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

export interface QRScanResponse {
  success: boolean;
  message: string;
  data?: {
    attendee: {
      id: string;
      name: string;
      email: string;
      is_validated: boolean;
      validated_at: string;
      ticket_code: string;
    };
    validation_time: string;
    scanned_by: string;
  };
  error?: string;
}

class QRScanningService {
  private static instance: QRScanningService;

  private constructor() {}

  public static getInstance(): QRScanningService {
    if (!QRScanningService.instance) {
      QRScanningService.instance = new QRScanningService();
    }
    return QRScanningService.instance;
  }

  public async scanQRCode(
    qrData: string, // This should be the full URL
    accessToken?: string
  ): Promise<QRScanResponse> {
    try {
      const requestBody = {
        qr_data: qrData,
      };

      console.log("Sending to backend:", JSON.stringify(requestBody));

      const response = await fetch(`${API_BASE_URL}/scan-qr-code/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error("Backend validation failed:", responseData);
        return {
          success: false,
          message: responseData.message || responseData.detail || "Validation failed",
        };
      }

      console.log("Backend validation successful:", responseData);
      return responseData;

    } catch (error) {
      console.error("Error during QR code API call:", error);
      return {
        success: false,
        message: "A network error occurred. Please try again.",
        error: error instanceof Error ? error.message : "Unknown network error",
      };
    }
  }
}

export default QRScanningService.getInstance();