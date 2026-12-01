
# AI DEVELOPMENT LOG – MemoryWall

This document records important AI-assisted development interactions, decisions, mistakes and corrections during the development of MemoryWall.

## Interaction 1 – Project Architecture

**Prompt:** Design a Visitor Photo Slideshow application with visitor registration, photo uploads, returning visitor identification and a live slideshow.

**AI Contribution:**
- Suggested Node.js and Express.js.
- Suggested SQLite for visitor and photo records.
- Suggested Socket.IO for real-time slideshow updates.
- Suggested separate visitor and slideshow interfaces.

**Developer Action:**
Reviewed the proposed architecture and created the project structure.

## Interaction 2 – Project Setup

**Prompt:** Provide terminal commands to create the complete project folder structure.

**AI Contribution:**
Generated a folder creation command.

**Mistake Identified:**
The first command used PowerShell syntax while the VS Code terminal was running Bash. Later, a Bash command using `&&` and `touch` was used in Windows PowerShell and produced errors.

**How It Was Corrected:**
Identified the terminal shell and used shell-specific commands for Bash and PowerShell.

## Interaction 3 – Database Design

**Prompt:** Create the SQLite database for visitors and uploaded photographs.

**AI Contribution:**
Created visitors and photos tables with a foreign key relationship.

**Developer Action:**
Executed the database initialization and confirmed that SQLite connected successfully.

## Interaction 4 – Visitor Registration

**Prompt:** Implement visitor registration and returning visitor identification.

**AI Contribution:**
Created registration and lookup APIs using unique visitor codes.

**Developer Action:**
Connected the frontend registration and lookup forms to the backend APIs.

## Interaction 5 – Real-Time Slideshow

**Prompt:** Create a slideshow that automatically displays uploaded photographs without refreshing.

**AI Contribution:**
Suggested Socket.IO for real-time communication and JavaScript timers for photo transitions.

**Developer Action:**
Created a separate slideshow interface and connected it to the Socket.IO server.

## Interaction 6 – Photo Upload Validation

**Prompt:** Implement photo uploading with file size, file type and consent validation.

**AI Contribution:**
Suggested Multer and file upload restrictions.

**Mistake Identified:**
The initial implementation checked `req.body.consent` before Multer processed the multipart form data. The consent value could therefore be unavailable at that point.

**How It Was Corrected:**
Moved consent verification to a request header and updated the frontend to send `x-photo-consent: true`. Added actual file-content validation using the file-type package.

## Interaction 7 – Admin Authentication

**Prompt:** Build an administrator login system with protected API routes.

**AI Contribution:**
Suggested bcrypt password hashing, JWT authentication and environment variables.

**Developer Observation:**
The login page initially displayed "Admin credentials are not configured" because the required environment variables were missing.

**How It Was Corrected:**
Generated a bcrypt password hash and a random JWT secret, then configured them in the local `.env` file.

## Interaction 8 – Admin Dashboard

**Prompt:** Create an administrator dashboard to view visitor statistics and manage photographs.

**AI Contribution:**
Generated admin APIs and a dashboard interface with photo activation, deactivation and deletion controls.

**Developer Action:**
Connected the dashboard to the protected backend routes.

## Interaction 9 – Real-Time Photo Management

**Prompt:** Ensure that photographs deactivated or deleted by the administrator are removed from connected slideshow screens.

**AI Contribution:**
Suggested additional Socket.IO events for photo status changes and deletions.

**Developer Action:**
Implemented the events in the backend and slideshow JavaScript.

## Final Developer Reflection

AI tools helped accelerate application development and provided implementation suggestions.

However, generated code was not accepted without review. Terminal errors, missing configuration, multipart request handling and application behaviour were checked during development.

The developer remained responsible for understanding, integrating, testing and correcting the generated code.
