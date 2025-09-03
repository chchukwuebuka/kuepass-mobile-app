import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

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

class CSVExportService {
  private escapeCSVValue(value: any): string {
    if (value === null || value === undefined) {
      return "";
    }

    const stringValue = String(value);

    // If the value contains comma, quote, or newline, wrap it in quotes and escape internal quotes
    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n")
    ) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
  }

  convertAttendeesToCSV(attendees: Attendee[]): string {
    if (attendees.length === 0) {
      return "";
    }

    // Define CSV headers
    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone Number",
      "Registration Date",
      "Ticket Type",
      "Payment Status",
      "Ticket Code",
      "Is Validated",
      "Validated At",
    ];

    // Create CSV header row
    const headerRow = headers.join(",");

    // Create data rows
    const dataRows = attendees.map((attendee) => {
      const row = [
        this.escapeCSVValue(attendee.id),
        this.escapeCSVValue(attendee.name),
        this.escapeCSVValue(attendee.email),
        this.escapeCSVValue(attendee.phone_number),
        this.escapeCSVValue(attendee.registration_date),
        this.escapeCSVValue(attendee.ticket_type),
        this.escapeCSVValue(attendee.payment_status),
        this.escapeCSVValue(attendee.ticket_code),
        this.escapeCSVValue(attendee.is_validated ? "Yes" : "No"),
        this.escapeCSVValue(attendee.validated_at),
      ];
      return row.join(",");
    });

    // Combine header and data rows
    return [headerRow, ...dataRows].join("\n");
  }

  async exportAttendeesToCSV(
    attendees: Attendee[],
    eventTitle: string
  ): Promise<void> {
    try {
      console.log("CSVExportService: Starting export process");
      console.log("CSVExportService: Attendees count:", attendees.length);

      if (attendees.length === 0) {
        throw new Error("No registered users found for this event");
      }

      // Convert attendees to CSV format
      const csvContent = this.convertAttendeesToCSV(attendees);

      if (!csvContent || csvContent.trim() === "") {
        throw new Error("No data to export - CSV content is empty");
      }

      // Try to save to external storage first, fallback to internal
      let fileUri: string;
      let documentsDir: string | null = null;

      try {
        // Try to save to external storage (Downloads)
        const externalDir = FileSystem.documentDirectory;
        if (externalDir) {
          documentsDir = externalDir;
        } else {
          throw new Error("External storage not available");
        }
      } catch (error) {
        console.log(
          "CSVExportService: External storage not available, using internal:",
          error
        );
        // Fallback to internal storage
        documentsDir = FileSystem.documentDirectory;
        if (!documentsDir) {
          throw new Error("No storage available");
        }
      }

      // Create filename with timestamp
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .split("T")[0];
      const filename = `registered_users_${eventTitle.replace(
        /[^a-zA-Z0-9]/g,
        "_"
      )}_${timestamp}.csv`;

      fileUri = `${documentsDir}${filename}`;

      // Write CSV content to file
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      console.log("CSVExportService: File saved to:", fileUri);

      // Always try to share the file
      const isSharingAvailable = await Sharing.isAvailableAsync();
      console.log("CSVExportService: Sharing available:", isSharingAvailable);

      if (isSharingAvailable) {
        try {
          await Sharing.shareAsync(fileUri, {
            mimeType: "text/csv",
            dialogTitle: `Export Registered Users - ${eventTitle}`,
            UTI: "public.comma-separated-values-text", // iOS
          });
          console.log("CSVExportService: File shared successfully");
        } catch (shareError) {
          console.log("CSVExportService: Sharing failed:", shareError);
          // If sharing fails, show the file path
          console.log("CSVExportService: File saved to:", fileUri);
        }
      } else {
        console.log(
          "CSVExportService: Sharing not available, file saved to:",
          fileUri
        );
      }
    } catch (error) {
      console.error("CSVExportService: Export error:", error);
      console.error("CSVExportService: Error details:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      throw error;
    }
  }
}

export const csvExportService = new CSVExportService();
