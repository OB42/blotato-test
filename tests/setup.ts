// Test setup file for Jest
// Configure any global test settings here

// Increase timeout for tests that involve API calls
jest.setTimeout(30000);

// Mock console.error to reduce noise in test output
const originalError = console.error;
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (args[0]?.includes?.("Error moderating post:")) {
      return; // Suppress expected error logs in tests
    }
    originalError(...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
