const FileSystem = require("expo-file-system");

async function testFileAccess() {
  try {
    console.log("Testing file system access...");

    // Get documents directory
    const documentsDir = FileSystem.documentDirectory;
    console.log("Documents directory:", documentsDir);

    if (!documentsDir) {
      console.log("ERROR: Documents directory not available");
      return;
    }

    // Create a test file
    const testFileUri = `${documentsDir}test_file_access.txt`;
    const testContent = `Test file created at ${new Date().toISOString()}\nThis is a test to verify file system access.`;

    console.log("Creating test file at:", testFileUri);

    await FileSystem.writeAsStringAsync(testFileUri, testContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    console.log("Test file created successfully!");

    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(testFileUri);
    console.log("File info:", fileInfo);

    // Read the file back
    const readContent = await FileSystem.readAsStringAsync(testFileUri);
    console.log("Read content:", readContent);

    console.log("File system test completed successfully!");
  } catch (error) {
    console.error("File system test failed:", error);
  }
}

testFileAccess();
