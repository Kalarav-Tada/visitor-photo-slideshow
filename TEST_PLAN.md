
# TEST PLAN – MemoryWall

## 1. Introduction

This document describes the manual testing approach for the MemoryWall Visitor Photo Slideshow application.

Testing focuses on visitor registration, photo uploading, returning visitor identification, slideshow functionality and administrator operations.

## 2. Test Environment

- Operating System: Windows
- Code Editor: Visual Studio Code
- Runtime: Node.js
- Backend: Express.js
- Database: SQLite
- Browser: Google Chrome
- Server Port: 5001

## 3. Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| TC01 | Open visitor website | Website loads successfully |
| TC02 | Register a new visitor | Visitor ID is generated |
| TC03 | Register without a name | Validation error appears |
| TC04 | Enter an existing Visitor ID | Returning visitor is identified |
| TC05 | Enter an invalid Visitor ID | Visitor not found message appears |
| TC06 | Upload a valid JPG | Photograph is saved |
| TC07 | Upload a valid PNG | Photograph is saved |
| TC08 | Upload a valid WebP | Photograph is saved |
| TC09 | Upload an invalid file | File is rejected |
| TC10 | Upload a photo larger than 8 MB | Upload is rejected |
| TC11 | Upload more than 10 photos | Upload is rejected |
| TC12 | Upload without consent | Upload is rejected |
| TC13 | Upload multiple photographs | Photographs are saved |
| TC14 | Open slideshow | Existing active photographs appear |
| TC15 | Upload while slideshow is open | New photo notification is received |
| TC16 | Wait for slideshow transition | Next photograph appears |
| TC17 | Pause slideshow | Automatic transition stops |
| TC18 | Resume slideshow | Automatic transition resumes |
| TC19 | Admin login with valid credentials | Dashboard opens |
| TC20 | Admin login with incorrect credentials | Login is rejected |
| TC21 | Open admin dashboard | Statistics are displayed |
| TC22 | Deactivate a photograph | Photograph is removed from slideshow |
| TC23 | Reactivate a photograph | Photograph becomes available again |
| TC24 | Delete a photograph | Photograph and database record are removed |
| TC25 | Access protected admin API without token | Request is rejected |

## 4. Test Results

Results should be updated after each test is actually performed.

| Test Group | Result |
|---|---|
| Visitor interface | Previously tested by developer |
| Database connection | Passed |
| Visitor registration | Previously tested by developer |
| Photo upload | Previously tested by developer |
| Slideshow | Previously tested by developer |
| Admin login | Passed after environment configuration |
| Admin photo management | Requires final verification |
| Invalid file and oversized file tests | Not yet verified |
| Simultaneous upload tests | Not yet verified |
| Protected API access tests | Not yet verified |

## 5. Known Limitations

- Additional automated tests have not been implemented.
- Simultaneous upload stress testing has not been completed.
- Production hosting has not been configured.
- Multi-administrator support is not implemented.

## 6. Conclusion

The manual test plan covers the primary application modules and important edge cases.

The final testing status must be updated based on actual execution results before production use.
