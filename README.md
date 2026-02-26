# Real Estate Lead Management System

A comprehensive MERN stack application for managing real estate leads with WhatsApp and email integration.

## Features

- Lead Management (CRUD operations)
- WhatsApp API Integration (Twilio/Meta)
- Email Marketing with SendGrid
- Role-based Access (Admin & Staff)
- Lead Filtering (pricing, status)
- Email tracking (sent, bounced, opened)

## Architecture

### WhatsApp Integration Options

#### Option 1: Twilio WhatsApp API (Recommended for Quick Start)
- Provider: Twilio
- Setup: Quick sandbox for testing, production requires approval
- Cost: Pay-as-you-go pricing
- Features: Send/receive messages, media support

#### Option 2: Meta WhatsApp Business API (Recommended for Production)
- Provider: Meta (Facebook)
- Setup: Requires business verification
- Cost: Conversation-based pricing
- Features: Full WhatsApp Business features, templates, webhooks

### Tech Stack

- Frontend: React.js with Material-UI
- Backend: Node.js + Express.js
- Database: MongoDB
- Authentication: JWT
- Email: SendGrid API
- WhatsApp: Twilio/Meta API

## Installation

```bash
# Install dependencies
npm run install-all

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials

# Run development server
npm run dev
```

## API Endpoints

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user

### Leads
- GET /api/leads - Get all leads (with filters)
- POST /api/leads - Create lead
- PUT /api/leads/:id - Update lead
- DELETE /api/leads/:id - Delete lead

### Email
- POST /api/email/send-bulk - Send bulk emails
- GET /api/email/status/:leadId - Get email status

### WhatsApp
- POST /api/whatsapp/send - Send WhatsApp message
- POST /api/whatsapp/webhook - Webhook for incoming messages

## Default Admin Credentials

Email: admin@realestate.com
Password: admin123

(Change after first login)
