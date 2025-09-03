const FileSystem = require("expo-file-system");
const Sharing = require("expo-sharing");

async function testCSVDownload() {
  try {
    console.log("=== CSV DOWNLOAD TEST ===");

    // Create sample CSV content
    const csvContent = `ID,Name,Email,Phone Number,Registration Date,Ticket Type,Payment Status,Ticket Code,Is Validated,Validated At
1,John Doe,john@example.com,+1234567890,2024-01-15T10:00:00Z,VIP,paid,ABC123,Yes,2024-01-15T11:00:00Z
2,Jane Smith,jane@example.com,+0987654321,2024-01-15T09:00:00Z,General,pending,DEF456,No,`;

    // Get documents directory
    const documentsDir = FileSystem.documentDirectory;
    console.log("Documents directory:", documentsDir);

    if (!documentsDir) {
      console.log("ERROR: Documents directory not available");
      return;
    }

    // Create filename
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .split("T")[0];
    const filename = `test_csv_export_${timestamp}.csv`;
    const fileUri = `${documentsDir}${filename}`;

    console.log("Creating test CSV file at:", fileUri);

    // Write CSV content to file
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    console.log("Test CSV file created successfully!");

    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    console.log("File info:", fileInfo);

    // Test sharing
    const isSharingAvailable = await Sharing.isAvailableAsync();
    console.log("Sharing available:", isSharingAvailable);

    if (isSharingAvailable) {
      console.log("Attempting to share file...");
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: "Test CSV Export",
      });
      console.log("File shared successfully!");
    } else {
      console.log("Sharing not available, file saved to:", fileUri);
    }

    console.log("=== CSV DOWNLOAD TEST COMPLETED ===");
  } catch (error) {
    console.error("CSV download test failed:", error);
  }
}

testCSVDownload();
