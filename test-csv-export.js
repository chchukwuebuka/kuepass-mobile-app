const { csvExportService } = require("./services/CSVExportService");

// Mock attendee data for testing
const mockAttendees = [
  {
    id: "1",
    event: "test-event",
    user: 123,
    email: "test@example.com",
    name: "John Doe",
    phone_number: "+1234567890",
    registration_date: "2024-01-15T10:00:00Z",
    responses: [],
    is_validated: true,
    validated_at: "2024-01-15T11:00:00Z",
    ticket_type: "VIP",
    payment_status: "paid",
    ticket_code: "ABC123",
  },
  {
    id: "2",
    event: "test-event",
    user: 124,
    email: "jane@example.com",
    name: "Jane Smith",
    phone_number: "+0987654321",
    registration_date: "2024-01-15T09:00:00Z",
    responses: [],
    is_validated: false,
    validated_at: null,
    ticket_type: "General",
    payment_status: "pending",
    ticket_code: "DEF456",
  },
];

async function testCSVExport() {
  try {
    console.log("Testing CSV export functionality...");
    console.log("Mock attendees:", mockAttendees.length);

    // Test CSV conversion
    const csvContent = csvExportService.convertAttendeesToCSV(mockAttendees);
    console.log("CSV content generated successfully");
    console.log("CSV preview:", csvContent.substring(0, 200));

    console.log("CSV export test completed successfully!");
  } catch (error) {
    console.error("CSV export test failed:", error);
  }
}

testCSVExport();
