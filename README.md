
# MemoryWall – Visitor Photo Slideshow

## 1. Project Overview

MemoryWall is a web-based visitor photo sharing and slideshow application. It allows visitors to register, upload their photographs, and display their memories on a shared TV or computer screen.

Returning visitors can use their unique Visitor ID to identify themselves and access their previously uploaded photographs.

The application also provides an administrator dashboard to monitor visitors and manage photographs displayed on the slideshow.

## 2. Features

### Visitor Features
- Register as a new visitor.
- Generate a unique Visitor ID.
- Identify returning visitors using their Visitor ID.
- Upload multiple photographs.
- Preview photographs before uploading.
- Drag-and-drop photo uploading.
- Provide consent before public photo display.
- View previously uploaded photographs.

### Slideshow Features
- Full-screen photo slideshow.
- Automatic photo transitions every 8 seconds.
- Real-time photo updates using Socket.IO.
- Display visitor names.
- Pause and resume slideshow.
- Full-screen viewing mode.

### Admin Features
- Password-protected administrator login.
- Dashboard statistics.
- View registered visitors.
- View uploaded photographs.
- Activate or deactivate photographs.
- Permanently delete photographs.
- Real-time slideshow updates after photo management actions.

### Security Features
- Image format validation.
- File size restriction.
- Maximum 10 photos per upload request.
- Randomized filenames.
- Password hashing using bcrypt.
- JWT-based administrator authentication.
- API rate limiting.
- HTTP security headers using Helmet.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | User interface design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | REST API |
| Socket.IO | Real-time communication |
| SQLite | Database |
| Better-SQLite3 | Database operations |
| Multer | File uploads |
| File-Type | Image content verification |
| bcryptjs | Password hashing |
| JSON Web Token | Admin authentication |
| Helmet | Security headers |
| Express Rate Limit | Request rate limiting |

## 4. Project Structure

```text
visitor-photo-slideshow/
│
├── database/
│   └── database.js
│
├── middleware/
│   ├── upload.js
│   ├── validateImage.js
│   ├── adminAuth.js
│   └── rateLimiter.js
│
├── routes/
│   ├── visitors.js
│   ├── photos.js
│   └── admin.js
│
├── public/
│   ├── index.html
│   ├── slideshow.html
│   ├── admin.html
│   ├── css/
│   │   ├── style.css
│   │   └── admin.css
│   └── js/
│       ├── upload.js
│       ├── slideshow.js
│       └── admin.js
│
├── uploads/
│
├── server.js
├── package.json
├── README.md
├── ASSUMPTIONS.md
├── AI_LOG.md
├── ARCHITECTURE.md
├── TEST_PLAN.md
├── .env.example
└── .gitignore
```

## 5. Installation and Setup

### Prerequisites

- Node.js LTS
- npm
- Visual Studio Code
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd visitor-photo-slideshow
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Configure environment variables

Create a `.env` file in the project root.

Add:

```env
PORT=5001
MAX_FILE_SIZE=8388608
SLIDE_DURATION=8000
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=YOUR_BCRYPT_HASH
JWT_SECRET=YOUR_SECRET_KEY
```

Generate a password hash using:

```bash
node -e "require('bcryptjs').hash('YOUR_PASSWORD', 12).then(console.log)"
```

Generate a JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never publish your actual `.env` file.

### Step 4: Start the application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

## 6. Application URLs

After starting the server:

| Interface | URL |
|---|---|
| Visitor Website | http://localhost:5001/index.html |
| TV Slideshow | http://localhost:5001/slideshow.html |
| Admin Dashboard | http://localhost:5001/admin.html |
| Backend Health Check | http://localhost:5001/api/health |

## 7. Database Design

The application uses SQLite with two main tables.

### Visitors

Stores visitor information:
- id
- name
- visitor_code
- created_at

### Photos

Stores photograph information:
- id
- visitor_id
- filename
- original_name
- mime_type
- file_size
- consent_given
- is_active
- created_at

Each photograph is associated with a registered visitor.

## 8. API Endpoints

### Visitor APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/visitors/register | Register visitor |
| POST | /api/visitors/lookup | Identify returning visitor |

### Photo APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/photos/:visitorCode | Upload photographs |
| GET | /api/photos | Retrieve active photographs |

### Admin APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/admin/login | Admin login |
| GET | /api/admin/dashboard | Dashboard statistics |
| GET | /api/admin/photos | Retrieve photographs |
| PATCH | /api/admin/photos/:id/status | Activate/deactivate photo |
| DELETE | /api/admin/photos/:id | Delete photograph |
| GET | /api/admin/visitors | Retrieve visitors |

## 9. Upload Restrictions

- Supported formats: JPEG, PNG and WebP.
- Maximum file size: 8 MB per photograph.
- Maximum photographs: 10 per upload request.
- Public slideshow display requires consent.
- Invalid image content is rejected.

## 10. Privacy and Security

- Visitors must provide consent before uploading photographs for public display.
- Visitor IDs are randomly generated.
- Administrator passwords are stored as bcrypt hashes.
- Administrator APIs require JWT authentication.
- Rate limiting is applied to registration, visitor lookup and photo upload.
- Administrators can deactivate or delete photographs.

## 11. Deployment

The application is currently configured for local development.

A public deployment link will be added after hosting is configured.

## 12. Future Improvements

- Cloud-based photograph storage.
- Email-based visitor verification.
- Multiple administrator accounts.
- Advanced photo moderation.
- Image optimization.
- Automated testing.
- Production deployment.

## 13. License

This project was developed as an academic assignment.
