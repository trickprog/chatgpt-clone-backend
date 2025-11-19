# ChatGPT Clone Backend

A robust backend service for a ChatGPT-like application with simulated LLM integration, built with Node.js, Express, TypeScript, and Supabase.

## 🎯 Features

### Core Functionality
- **User Authentication**: Secure JWT-based authentication via Supabase
- **Conversation Management**: Create, read, update, and delete conversations
- **Message Storage**: Store and retrieve chat messages with proper access control
- **LLM Integration Simulation**: Simulates external LLM API calls with realistic delays (10-20 seconds)

### Security & Access Control
- **Row-Level Security (RLS)**: Users can only access their own data
- **Authentication Middleware**: Protected routes with JWT verification
- **User Isolation**: Conversations and messages are strictly isolated per user

### LLM Simulation Architecture
The backend is structured as if integrating with a real LLM service (like OpenAI), but currently simulates responses:

- **Service Abstraction**: `LLMService` class handles all LLM interactions
- **HTTP-like Structure**: Uses Axios configuration mimicking real API calls
- **Async Processing**: 10-20 second random delays simulate real LLM processing
- **Multi-sentence Responses**: Returns realistic, contextual responses
- **Context Aware**: Includes conversation history for better responses
- **Non-blocking**: Async handling ensures other requests aren't affected

## 📁 Project Structure

```
chatgpt-clone-backend/
├── src/
│   ├── config/
│   │   ├── config.ts           # Environment configuration
│   │   └── supabase.ts         # Supabase client setup
│   ├── middleware/
│   │   ├── auth.ts             # JWT authentication middleware
│   │   └── errorHandler.ts    # Global error handling
│   ├── routes/
│   │   ├── conversations.ts   # Conversation CRUD endpoints
│   │   └── messages.ts        # Message endpoints with LLM integration
│   ├── services/
│   │   ├── LLMService.ts      # Simulated LLM API integration
│   │   ├── MessageService.ts  # Message business logic
│   │   └── ConversationService.ts  # Conversation business logic
│   ├── types/
│   │   ├── express.d.ts       # Express type extensions
│   │   └── index.ts           # Shared TypeScript types
│   └── server.ts              # Express app entry point
├── database/
│   └── schema.sql             # Database schema with RLS policies
├── .env.example               # Environment variables template
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   cd chatgpt-clone-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```env
   PORT=5000
   NODE_ENV=development
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_KEY=your_supabase_service_role_key
   CLIENT_URL=http://localhost:3000
   ```

4. **Setup database**
   - Go to your Supabase project
   - Open the SQL Editor
   - Run the contents of `database/schema.sql`
   - This creates tables and Row-Level Security policies

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Health Check
- **GET** `/health` - Server health check

### Conversations
- **GET** `/api/conversations` - Get all user conversations
- **POST** `/api/conversations` - Create new conversation
- **GET** `/api/conversations/:id` - Get single conversation
- **PUT** `/api/conversations/:id` - Update conversation title
- **DELETE** `/api/conversations/:id` - Delete conversation
- **GET** `/api/conversations/stats/summary` - Get conversation statistics

### Messages
- **GET** `/api/messages/:conversationId` - Get all messages in conversation
- **POST** `/api/messages/:conversationId` - Send message and receive AI response
  - **Important**: This endpoint simulates LLM processing with 10-20 second delay
  - Returns both user message and AI response
- **POST** `/api/messages/:conversationId/user-only` - Create message without AI response
- **DELETE** `/api/messages/:conversationId/:messageId` - Delete message
- **GET** `/api/messages/:conversationId/stats/count` - Get message count

### Example Request: Send Message

```bash
POST /api/messages/:conversationId
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "content": "What is machine learning?"
}
```

**Response** (after 10-20 seconds):
```json
{
  "success": true,
  "data": {
    "userMessage": {
      "id": "uuid",
      "conversation_id": "uuid",
      "role": "user",
      "content": "What is machine learning?",
      "created_at": "2024-01-01T10:00:00Z"
    },
    "aiMessage": {
      "id": "uuid",
      "conversation_id": "uuid",
      "role": "assistant",
      "content": "Machine learning is a fascinating field...",
      "created_at": "2024-01-01T10:00:15Z"
    }
  },
  "message": "Messages created successfully"
}
```

## 🔒 Security Features

### Row-Level Security (RLS)
All database tables have RLS policies ensuring:
- Users can only read their own conversations
- Users can only create messages in their own conversations
- Users cannot access other users' data
- Automatic user_id validation on all operations

### Authentication
- JWT tokens issued by Supabase Auth
- Tokens verified on every protected route
- User context available in `req.user`

### Data Isolation
- All queries filtered by `user_id`
- Service layer enforces ownership verification
- No cross-user data leakage

## 🤖 LLM Integration Details

### Current Implementation (Simulation)
The `LLMService` class simulates external LLM API integration:

```typescript
// Service structure mimics real API integration
await LLMService.generateResponse({
  message: userMessage,
  conversationHistory: previousMessages
});
```

**Simulation Features:**
- Random 10-20 second delay
- Multi-sentence, contextual responses
- Conversation history awareness
- Error handling and fallbacks
- Axios-like HTTP configuration structure

### Future Real Integration
To integrate with a real LLM service (e.g., OpenAI):

1. **Add API credentials to `.env`:**
   ```env
   LLM_API_URL=https://api.openai.com/v1/chat/completions
   LLM_API_KEY=your_openai_api_key
   ```

2. **Uncomment real API call in `LLMService.ts`:**
   ```typescript
   // Replace simulation with:
   const response = await axios(requestConfig);
   return this.parseAPIResponse(response.data);
   ```

3. **No other changes needed** - the architecture is ready!

## 🧪 Development

### Available Scripts
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

### Environment Modes
- **Development**: Detailed error messages, stack traces, console logs
- **Production**: Sanitized errors, optimized logging

## 📊 Database Schema

### Tables
- **users**: User accounts (managed by Supabase Auth)
- **conversations**: Chat conversations
- **messages**: Individual messages in conversations

### Key Relationships
- `conversations.user_id` → `users.id`
- `messages.conversation_id` → `conversations.id`
- Cascade deletes for data integrity

## 🔄 Request Flow

1. **Client sends message** → POST `/api/messages/:conversationId`
2. **Auth middleware** verifies JWT token
3. **MessageService** validates conversation ownership
4. **User message created** in database
5. **LLMService called** (10-20 second delay simulation)
6. **AI response generated** with conversation context
7. **AI message created** in database
8. **Both messages returned** to client

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth (JWT)
- **ORM**: Supabase Client
- **Validation**: express-validator
- **HTTP Client**: Axios (for LLM simulation structure)

## 📝 Key Design Decisions

1. **Service Layer Pattern**: Business logic separated from routes
2. **LLM Service Abstraction**: Easy to swap simulation for real API
3. **Async/Non-blocking**: LLM delays don't block other requests
4. **Security First**: RLS + middleware + service-level validation
5. **Type Safety**: Full TypeScript coverage
6. **Error Handling**: Centralized error handler with proper status codes

## 🚨 Important Notes

- **No Frontend Mocking**: All AI responses come from backend
- **Conversation Context**: Last 10 messages sent to LLM for context
- **Timeout Handling**: 30-second timeout on LLM service calls
- **Fallback Responses**: Graceful handling if LLM service fails

## 📚 API Response Format

All API responses follow this structure:

```typescript
// Success Response
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}

// Error Response
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE" // optional
}
```

## 🔍 Troubleshooting

### Common Issues

1. **"Conversation not found or access denied"**
   - Check if conversation belongs to authenticated user
   - Verify JWT token is valid

2. **LLM response taking too long**
   - Expected: 10-20 seconds (simulation)
   - Check server logs for processing status

3. **Database connection errors**
   - Verify Supabase credentials in `.env`
   - Check Supabase project status

## 📞 Support

For questions or issues, please check:
- Server logs for detailed error messages
- Supabase dashboard for database issues
- API response error messages

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [Supabase Documentation](https://supabase.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Built with ❤️ for learning and demonstration purposes**
#   c h a t g p t - c l o n e - b a c k e n d  
 