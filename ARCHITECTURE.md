
# SYSTEM ARCHITECTURE – MemoryWall

## 1. Introduction

MemoryWall follows a client-server architecture.

The frontend provides separate interfaces for visitors, administrators and slideshow displays. The backend handles business logic, database operations, file uploads and real-time communication.

## 2. Technology Stack and Reasons

| Technology | Reason |
|---|---|
| HTML5 | Semantic frontend structure |
| CSS3 | Responsive interface styling |
| JavaScript | Client-side interactions |
| Node.js | JavaScript backend runtime |
| Express.js | API routing and middleware |
| Socket.IO | Real-time communication |
| SQLite | Lightweight relational database |
| Better-SQLite3 | Synchronous SQLite operations |
| Multer | Multipart file uploads |
| File-Type | Actual image signature verification |
| bcryptjs | Secure password hashing |
| JWT | Administrator authentication |
| Helmet | HTTP security headers |
| Express Rate Limit | API request limiting |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    V[Visitor Browser]
    A[Admin Browser]
    T[TV / Slideshow Browser]

    S[Node.js and Express Server]
    R[REST API Routes]
    U[Upload Middleware]
    VAL[Image Validation]
    DB[(SQLite Database)]
    FS[Local Photo Storage]
    IO[Socket.IO Server]

    V -->|Registration / Lookup| R
    V -->|Photo Upload| U
    U --> VAL
    VAL --> R
    R --> DB
    R --> FS

    A -->|Admin Login / Management| R
    R --> DB
    R --> FS

    S --> R
    R --> IO
    IO -->|Live Photo Updates| T
    IO -->|Photo Status / Deletion| T

    T -->|Fetch Active Photos| R
    R --> DB
    R --> FS
```

## 4. Application Modules

### 4.1 Visitor Module

Responsibilities:
- Register visitors.
- Generate unique Visitor IDs.
- Identify returning visitors.
- Retrieve previous photographs.
- Upload new photographs.
- Obtain public-display consent.

### 4.2 Photo Upload Module

Responsibilities:
- Accept multipart image uploads.
- Validate file size.
- Validate allowed MIME types.
- Verify actual file signatures.
- Generate unique filenames.
- Save photograph records in SQLite.
- Notify connected slideshow screens.

### 4.3 Slideshow Module

Responsibilities:
- Retrieve active photographs.
- Display photographs automatically.
- Show visitor names.
- Receive new-photo events through Socket.IO.
- Handle activation, deactivation and deletion events.

### 4.4 Admin Module

Responsibilities:
- Authenticate administrators.
- Generate and verify JWT tokens.
- Display dashboard statistics.
- Retrieve registered visitors.
- Manage uploaded photographs.
- Activate, deactivate and delete photographs.

## 5. Database Design

### Visitors Table

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| name | TEXT | Visitor name |
| visitor_code | TEXT | Unique visitor ID |
| created_at | DATETIME | Registration time |

### Photos Table

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| visitor_id | INTEGER | Foreign key |
| filename | TEXT | Stored filename |
| original_name | TEXT | Original filename |
| mime_type | TEXT | Image MIME type |
| file_size | INTEGER | File size |
| consent_given | INTEGER | Consent status |
| is_active | INTEGER | Slideshow visibility |
| created_at | DATETIME | Upload time |

Relationship:

One visitor can upload multiple photographs.

A photo belongs to one registered visitor.

## 6. Real-Time Communication

Socket.IO is used to communicate between the backend and connected slideshow browsers.

Events include:

- `new-photos`: Notifies the slideshow about newly uploaded photographs.
- `photo-status-changed`: Notifies the slideshow when an administrator activates or deactivates a photograph.
- `photo-deleted`: Notifies the slideshow when a photograph is deleted.

## 7. Security Considerations

- Passwords are hashed using bcrypt.
- Administrator routes require JWT authentication.
- Rate limiting restricts repeated API requests.
- Helmet adds HTTP security headers.
- Uploaded image contents are verified.
- Random filenames reduce filename collisions.
- Photo display requires consent.

## 8. Storage Design

The application uses two forms of local storage:

1. SQLite database: Stores visitor and photograph metadata.
2. Upload directory: Stores the actual photograph files.

## 9. Future Architectural Improvements

- Cloud object storage.
- Shared rate-limit storage for multiple server instances.
- Dedicated user authentication.
- Role-based administrator accounts.
- Automated test coverage.
- Production deployment and HTTPS.
