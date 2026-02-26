# Real Estate Lead Management System - Architecture

## System Overview

A full-stack MERN application for managing real estate leads with integrated communication channels (WhatsApp & Email).

## Technology Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- SendGrid for email
- Twilio/Meta for WhatsApp

### Frontend
- React.js 18
- Material-UI (MUI) components
- React Router for navigation
- Axios for API calls

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐              │
│  │Dashboard │  │  Leads   │  │Email Campaign│              │
│  └──────────┘  └──────────┘  └──────────────┘              │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ REST API (JWT Auth)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Express.js)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │  Leads   │  │  Email   │  │ WhatsApp │   │
│  │  Routes  │  │  Routes  │  │  Routes  │  │  Routes  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Middleware (Auth, RBAC)                  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB Database                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │  Users   │  │  Leads   │  │EmailLogs │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
│  ┌──────────────┐  ┌──────────────────────────────────┐    │
│  │   SendGrid   │  │  Twilio/Meta WhatsApp API        │    │
│  │  Email API   │  │                                  │    │
│  └──────────────┘  └──────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## WhatsApp Integration Architecture

### Option 1: Twilio WhatsApp API (Recommended for Quick Start)

**Provider:** Twilio
**Endpoint:** https://api.twilio.com/2010-04-01/Accounts/{AccountSid}/Messages.json

**Pros:**
- Quick setup with sandbox for testing
- Simple REST API
- Good documentation
- Pay-as-you-go pricing

**Cons:**
- Requires approval for production
- Limited to 24-hour session window
- Template approval needed

**Setup Steps:**
1. Create Twilio account
2. Get Account SID and Auth Token
3. Configure WhatsApp sandbox
4. Set webhook URL for incoming messages
5. Apply for production access

### Option 2: Meta WhatsApp Business API (Recommended for Production)

**Provider:** Meta (Facebook)
**Endpoint:** https://graph.facebook.com/v18.0/{phone-number-id}/messages

**Pros:**
- Official WhatsApp Business solution
- Rich features (templates, media, buttons)
- Better for high volume
- Direct integration with Facebook ecosystem

**Cons:**
- Requires business verification
- More complex setup
- Conversation-based pricing

**Setup Steps:**
1. Create Meta Business account
2. Set up WhatsApp Business App
3. Complete business verification
4. Get Phone Number ID and Access Token
5. Configure webhooks
6. Create message templates

## Database Schema

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: Enum ['admin', 'staff'],
  isActive: Boolean,
  timestamps
}
```

### Lead Collection
```javascript
{
  name: String,
  email: String,
  phone: String,
  whatsappNumber: String,
  status: Enum ['new', 'contacted', 'qualified', 'negotiation', 'closed', 'lost'],
  source: Enum ['website', 'referral', 'social_media', 'walk_in', 'other'],
  interestedIn: Enum ['buy', 'rent', 'sell'],
  propertyType: Enum ['apartment', 'villa', 'land', 'commercial', 'other'],
  budget: { min: Number, max: Number },
  location: String,
  notes: String,
  assignedTo: ObjectId (ref: User),
  emailStatus: {
    lastSent: Date,
    sentCount: Number,
    opened: Boolean,
    bounced: Boolean,
    clicked: Boolean
  },
  whatsappStatus: {
    lastSent: Date,
    sentCount: Number,
    delivered: Boolean,
    read: Boolean
  },
  timestamps
}
```

### EmailLog Collection
```javascript
{
  lead: ObjectId (ref: Lead),
  to: String,
  subject: String,
  status: Enum ['sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed'],
  sendgridMessageId: String,
  error: String,
  sentBy: ObjectId (ref: User),
  timestamps
}
```

## API Endpoints

### Authentication
- POST /api/auth/register - Register user (Admin only)
- POST /api/auth/login - Login
- GET /api/auth/me - Get current user

### Leads
- GET /api/leads - Get all leads (filtered)
- GET /api/leads/:id - Get single lead
- POST /api/leads - Create lead
- PUT /api/leads/:id - Update lead
- DELETE /api/leads/:id - Delete lead (Admin only)

### Email
- POST /api/email/send-bulk - Send bulk emails
- GET /api/email/status/:leadId - Get email status
- POST /api/email/webhook - SendGrid webhook

### WhatsApp
- POST /api/whatsapp/send - Send WhatsApp message
- POST /api/whatsapp/webhook/twilio - Twilio webhook
- GET/POST /api/whatsapp/webhook/meta - Meta webhook

## Security Features

1. JWT-based authentication
2. Password hashing with bcrypt
3. Role-based access control (RBAC)
4. Protected routes
5. Input validation
6. CORS configuration

## Scalability Considerations

1. Database indexing on frequently queried fields
2. Batch email processing (max 100 per batch)
3. Webhook handling for async updates
4. Stateless JWT authentication
5. Horizontal scaling capability

## Deployment Recommendations

### Backend
- Deploy on: Heroku, AWS EC2, DigitalOcean
- Use PM2 for process management
- Set up MongoDB Atlas for database
- Configure environment variables

### Frontend
- Deploy on: Vercel, Netlify, AWS S3 + CloudFront
- Build optimized production bundle
- Configure API proxy

### Webhooks
- Use ngrok for local testing
- Set up SSL certificates for production
- Configure webhook URLs in SendGrid and Twilio/Meta dashboards
