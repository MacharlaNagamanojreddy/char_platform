# CHAR Platform - Collaborative Hierarchical AI Reasoning

A production-grade multi-agent AI orchestration platform that enables users to create, manage, and execute collaborative AI reasoning workflows through a polished dark dashboard interface.

## Features

### 🔐 Authentication & Authorization
- **JWT-Secured Sessions** - Secure session management with Manus OAuth integration
- **Role-Based Access Control** - Admin and user roles with granular permissions
- **Protected Procedures** - All sensitive operations require authentication

### 🤖 Multi-Agent Orchestration
- **8 Specialized Agent Types**:
  - **Planner Agent** - Decomposes complex tasks into manageable subtasks
  - **Research Agent** - Retrieves and analyzes information from knowledge base
  - **Developer Agent** - Generates and refines code solutions
  - **Reviewer Agent** - Validates and reviews agent outputs
  - **Critic Agent** - Identifies problems and suggests improvements
  - **Memory Agent** - Manages conversation history and context
  - **Tool Agent** - Executes external tools and APIs
  - **Documentation Agent** - Generates documentation and reports

- **Workflow Orchestration** - LangGraph-style state machine for agent coordination
- **Agent-to-Agent Communication** - Message passing between specialized agents
- **Execution Tracing** - Step-by-step logging of agent reasoning

### 💬 Real-Time Chat Interface
- **Streaming LLM Responses** - Real-time response streaming with WebSocket support
- **Markdown Rendering** - Full markdown support with syntax highlighting
- **Message History** - Persistent conversation storage with retrieval
- **Multi-Turn Conversations** - Maintain context across multiple exchanges

### 📚 RAG (Retrieval Augmented Generation) System
- **Document Upload** - Support for PDF, TXT, DOCX, Markdown, and CSV files
- **Semantic Search** - Vector-based similarity search for context retrieval
- **Document Chunking** - Intelligent text chunking for optimal retrieval
- **Embedding Generation** - LLM-powered embedding creation
- **Signed URLs** - Secure file serving with expiring URLs

### 📊 Workflow Management
- **Workflow Definition** - Visual workflow builder for agent pipelines
- **Execution Monitoring** - Real-time status tracking and progress updates
- **Step-by-Step Traces** - Detailed execution logs for debugging
- **Execution History** - Complete audit trail of all workflow runs
- **Error Handling** - Graceful error recovery with detailed error messages

### 🎨 Professional Dashboard
- **Dark Glassmorphism Design** - Modern, professional aesthetic inspired by GitHub, Notion, and OpenAI
- **Responsive Layout** - Fully responsive design for all screen sizes
- **Sidebar Navigation** - Persistent navigation for easy access
- **Micro-Animations** - Smooth transitions and interactive feedback
- **Real-Time Updates** - WebSocket-powered live status updates

### 🔒 Security Features
- **Input Validation** - Zod-based schema validation for all inputs
- **Rate Limiting** - API rate limiting to prevent abuse
- **XSS Protection** - React-based XSS prevention
- **CSRF Protection** - CSRF token validation on state-changing operations
- **Secure File Upload** - File type and size validation
- **Audit Logging** - Complete audit trail of all user actions

### 📢 Notifications & Alerts
- **Owner Notifications** - Critical event notifications for platform owner
- **Workflow Alerts** - Notifications for workflow completion/failure
- **Activity Feed** - Real-time activity tracking and display
- **Error Alerts** - Immediate notification of system errors

## Architecture

### Backend Stack
- **Framework**: Express.js with tRPC
- **Database**: MySQL/TiDB with Drizzle ORM
- **LLM Integration**: Built-in Manus LLM API with streaming support
- **Storage**: S3-compatible storage for documents
- **Vector Store**: Embedding-based semantic search

### Frontend Stack
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4 with custom glassmorphism theme
- **UI Components**: shadcn/ui component library
- **State Management**: React Query with tRPC
- **Routing**: Wouter for lightweight routing
- **Markdown**: Streamdown for markdown rendering

### Database Schema
```
users
├── id (PK)
├── openId (unique)
├── name
├── email
├── role (admin/user)
└── timestamps

projects
├── id (PK)
├── userId (FK)
├── name
├── description
└── timestamps

workflows
├── id (PK)
├── projectId (FK)
├── name
├── definition (JSON)
├── status
└── timestamps

agents
├── id (PK)
├── projectId (FK)
├── name
├── role
├── systemPrompt
├── model
├── tools (JSON)
└── timestamps

messages
├── id (PK)
├── workflowId (FK)
├── agentId (FK)
├── content
├── role (user/assistant)
└── createdAt

files
├── id (PK)
├── userId (FK)
├── name
├── fileKey (S3 reference)
├── mimeType
├── size
└── timestamps

embeddings
├── id (PK)
├── fileId (FK)
├── content
├── embedding (vector)
└── createdAt

audit_logs
├── id (PK)
├── userId (FK)
├── action
├── resource
├── details (JSON)
└── createdAt

workflow_executions
├── id (PK)
├── workflowId (FK)
├── status
├── startedAt
├── completedAt
└── result

execution_steps
├── id (PK)
├── executionId (FK)
├── agentId (FK)
├── input
├── output
├── status
└── timestamps
```

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database
- Manus account with LLM API access

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/MacharlaNagamanojreddy/CHAR.git
cd CHAR
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Setup environment variables**
```bash
# Copy example env file
cp .env.example .env

# Update with your values:
# - DATABASE_URL
# - VITE_APP_ID
# - OAUTH_SERVER_URL
# - BUILT_IN_FORGE_API_URL
# - BUILT_IN_FORGE_API_KEY
```

4. **Setup database**
```bash
# Generate migrations
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate
```

5. **Start development server**
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Usage

### Creating a Project
1. Navigate to **Projects** page
2. Click **New Project**
3. Enter project name and description
4. Click **Create Project**

### Creating Agents
1. Navigate to **Agents** page
2. Select a project
3. Click **New Agent**
4. Configure agent:
   - Name
   - Role (Planner, Research, Developer, etc.)
   - System Prompt
   - Model selection
   - Tool assignments
5. Click **Create Agent**

### Creating Workflows
1. Navigate to **Workflows** page
2. Select a project
3. Click **New Workflow**
4. Define workflow:
   - Add agents in sequence
   - Configure agent parameters
   - Set execution options
5. Click **Create Workflow**

### Uploading Documents
1. Navigate to **Documents** page
2. Click **Upload Document** or drag-and-drop
3. Select file (PDF, TXT, DOCX, Markdown, CSV)
4. File is automatically processed and indexed
5. Documents are now available for RAG context

### Running Workflows
1. Navigate to **Workflows** page
2. Select workflow
3. Click **Execute**
4. Provide input/prompt
5. Monitor execution in real-time
6. View step-by-step traces
7. Review final output

### Chat Interface
1. Navigate to **Chat** page
2. Select a workflow context (optional)
3. Type message
4. Send and receive streaming responses
5. View conversation history
6. Export conversation if needed

## API Documentation

### Authentication
```bash
POST /api/oauth/callback
GET /api/trpc/auth.me
POST /api/trpc/auth.logout
```

### Projects
```bash
POST /api/trpc/projects.create
GET /api/trpc/projects.list
GET /api/trpc/projects.get
PUT /api/trpc/projects.update
DELETE /api/trpc/projects.delete
```

### Workflows
```bash
POST /api/trpc/workflows.create
GET /api/trpc/workflows.list
GET /api/trpc/workflows.get
PUT /api/trpc/workflows.update
DELETE /api/trpc/workflows.delete
POST /api/trpc/workflows.execute
```

### Agents
```bash
POST /api/trpc/agents.create
GET /api/trpc/agents.list
GET /api/trpc/agents.get
PUT /api/trpc/agents.update
DELETE /api/trpc/agents.delete
```

### Chat
```bash
POST /api/trpc/chat.send
GET /api/trpc/chat.getHistory
```

### Files
```bash
POST /api/files/upload (multipart/form-data)
GET /api/trpc/files.list
DELETE /api/trpc/files.delete
```

### Audit Logs
```bash
GET /api/trpc/audit.getLogs
```

## Development

### Project Structure
```
char_platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── hooks/         # Custom hooks
│   │   ├── contexts/      # React contexts
│   │   └── lib/           # Utilities
│   └── index.html
├── server/                # Express backend
│   ├── agents/            # Agent implementations
│   ├── services/          # Business logic
│   ├── routes/            # API routes
│   ├── _core/             # Core infrastructure
│   └── db.ts              # Database helpers
├── drizzle/               # Database schema
├── shared/                # Shared types and schemas
└── storage/               # Storage utilities
```

### Running Tests
```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/agents/base.test.ts
```

### Building for Production
```bash
# Build frontend and backend
pnpm build

# Start production server
pnpm start
```

### Code Quality
```bash
# Type check
pnpm check

# Format code
pnpm format

# Lint (if configured)
pnpm lint
```

## Deployment

### Docker Deployment
```bash
# Build Docker image
docker build -t char-platform .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e VITE_APP_ID="..." \
  char-platform
```

### Environment Variables for Production
```
NODE_ENV=production
DATABASE_URL=mysql://user:password@host:3306/char
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im/forge
BUILT_IN_FORGE_API_KEY=your_api_key
JWT_SECRET=your_secret_key
```

## Performance Optimization

- **Database Indexing** - Optimized indexes on frequently queried columns
- **Query Caching** - Redis-based caching for frequently accessed data
- **API Response Compression** - gzip compression for API responses
- **Frontend Code Splitting** - Lazy loading of page components
- **Image Optimization** - Optimized image serving via S3
- **WebSocket Optimization** - Efficient real-time communication

## Security Best Practices

1. **Input Validation** - All inputs validated with Zod schemas
2. **Rate Limiting** - API endpoints rate-limited to prevent abuse
3. **HTTPS Only** - All communication over HTTPS in production
4. **CORS Configuration** - Strict CORS policy for API access
5. **Secret Management** - Secrets stored in environment variables
6. **Audit Logging** - All user actions logged for compliance
7. **File Upload Security** - File type and size validation
8. **SQL Injection Prevention** - ORM-based query building

## Troubleshooting

### Database Connection Error
```
Error: ECONNREFUSED 127.0.0.1:3306
```
- Ensure MySQL/TiDB is running
- Check DATABASE_URL in .env
- Verify database credentials

### LLM API Error
```
Error: 401 Unauthorized
```
- Check BUILT_IN_FORGE_API_KEY
- Verify API key has LLM access
- Check BUILT_IN_FORGE_API_URL

### WebSocket Connection Error
```
Error: WebSocket connection failed
```
- Check browser console for errors
- Verify server is running
- Check CORS configuration

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: support@char-platform.com
- Documentation: https://docs.char-platform.com

## Roadmap

### Q3 2026
- [ ] Advanced workflow visualization with React Flow
- [ ] Real-time collaboration features
- [ ] Custom tool integration framework
- [ ] Advanced RAG with hybrid search

### Q4 2026
- [ ] Mobile app (React Native)
- [ ] API marketplace
- [ ] Enterprise SSO integration
- [ ] Advanced analytics dashboard

## Acknowledgments

- Built with React, Express, and TypeScript
- UI components from shadcn/ui
- Icons from Lucide React
- Styling with Tailwind CSS
- Database with Drizzle ORM
