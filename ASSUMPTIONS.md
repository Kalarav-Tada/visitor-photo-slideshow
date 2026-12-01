
# ASSUMPTIONS – MemoryWall

This document explains the assumptions made while designing and developing the Visitor Photo Slideshow application.

## 1. Visitor Identification

**Assumption:** Each visitor receives a unique Visitor ID during registration.

**Reason:** The assignment requires returning visitors to be identified. A unique random ID provides a simple identification mechanism without requiring visitors to create passwords.

## 2. Returning Visitors

**Assumption:** Returning visitors enter their previously generated Visitor ID.

**Reason:** This allows the application to identify visitors and retrieve their previous photographs.

## 3. Slideshow Duration

**Assumption:** Each photograph is displayed for 8 seconds.

**Reason:** Eight seconds provides sufficient viewing time without making the slideshow unnecessarily slow.

## 4. Supported Image Formats

**Assumption:** Only JPEG, PNG and WebP photographs are accepted.

**Reason:** These are commonly supported image formats suitable for browser-based display.

## 5. Upload Size Limit

**Assumption:** Each photograph can have a maximum size of 8 MB.

**Reason:** This helps control storage consumption and upload time.

## 6. Maximum Upload Quantity

**Assumption:** Visitors can upload up to 10 photographs in one request.

**Reason:** This provides flexibility while limiting excessive uploads in a single request.

## 7. Consent and Privacy

**Assumption:** Visitors must explicitly agree to public slideshow display before uploading photographs.

**Reason:** Photographs may contain identifiable people, so consent is necessary before public display.

## 8. Previous Photograph Retention

**Assumption:** Previously uploaded photographs remain stored until removed by an administrator.

**Reason:** Returning visitors are expected to have their previous photographs included again.

## 9. Administrator

**Assumption:** The prototype uses one administrator account configured through environment variables.

**Reason:** The assignment requires the factory/event owner to manage and monitor photographs. A single administrator account is sufficient for the initial prototype.

## 10. Photo Management

**Assumption:** Administrators can activate, deactivate and permanently delete photographs.

**Reason:** This provides control over the content displayed on the public slideshow.

## 11. Simultaneous Uploads

**Assumption:** Multiple visitors may upload photographs at the same time.

**Reason:** The application may be used during events where many visitors upload photographs concurrently.

The backend uses unique filenames and database transactions to reduce file conflicts and maintain database consistency.

## 12. Technology Selection

**Assumption:** The application uses Node.js, Express.js, Socket.IO and SQLite.

**Reason:** These technologies support backend development, real-time communication and lightweight database storage without requiring a separate database server.

## 13. Local Storage

**Assumption:** Photographs are stored in the application's local uploads directory.

**Reason:** Local storage simplifies development and demonstration without requiring a paid cloud-storage service.

## 14. Deployment

**Assumption:** The initial application is developed and demonstrated locally.

**Reason:** The main objective is to demonstrate the application functionality and architecture before configuring public hosting.

## 15. Slideshow Display

**Assumption:** A separate browser page is used for the slideshow.

**Reason:** A dedicated page can run on a TV or computer independently of the visitor upload interface.
