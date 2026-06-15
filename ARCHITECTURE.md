# CHAR Platform - Architecture Documentation

## System Overview

CHAR (Collaborative Hierarchical AI Reasoning) is a production-grade multi-agent AI orchestration platform that enables users to create, manage, and execute collaborative AI reasoning workflows. The system follows a modular, scalable architecture designed for enterprise use.

### Core Principles

**Modularity:** Each agent, service, and component operates independently with well-defined interfaces, enabling easy extension and maintenance.

**Scalability:** The architecture supports horizontal scaling through stateless services, distributed task queues, and vector database integration.

**Security:** Role-based access control, input validation, rate limiting, and secure file handling are built into every layer.

**Real-time Collaboration:** WebSocket streaming enables real-time agent status updates, workflow progress tracking, and chat message delivery.

**Explainability:** Every agent action, workflow step, and reasoning trace is logged and accessible through the audit system.

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TypeScript)            │
│        Dashboard, Chat, Graph Visualization, File Upload    │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API + WebSocket
┌────────────────────────▼────────────────────────────────────┐
│              API Gateway & Authentication                   │
│         JWT Validation, Rate Limiting, CSRF Protection      │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  tRPC Router Layer                          │
│    Procedures: projects, workflows, agents, chat, files     │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│              Business Logic & Services                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Workflow Engine      │ Agent Orchestrator            │  │
│  │ RAG Pipeline         │ Memory Manager                │  │
│  │ Chat Service         │ File Handler                  │  │
│  │ Audit Logger         │ Notification Service          │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                 Data & Integration Layer                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ PostgreSQL Database  │ Qdrant Vector Store           │  │
│  │ Redis Cache          │ S3 File Storage               │  │
│  │ LLM API Integration  │ Embedding Service             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Authentication & Authorization

**Purpose:** Secure user access and enforce role-based permissions.

**Components:**
- JWT token generation and validation
- OAuth integration with Manus platform
- Session cookie management
- Role-based access control (admin/user)

**Flow:**
1. User initiates login via OAuth
2. Manus OAuth provider redirects to callback
3. Backend validates OAuth code and creates JWT token
4. Session cookie stored securely (httpOnly, secure, sameSite=none)
5. Protected procedures check JWT and enforce role permissions

**Security Measures:**
- JWT signed with HS256 algorithm
- Session cookies httpOnly and secure
- CSRF tokens on state-changing operations
- Rate limiting on auth endpoints

---

### 2. Project & Workflow Management

**Purpose:** Organize and manage AI reasoning workflows within projects.

**Database Tables:**
- `projects`: User-owned project containers
- `workflows`: Workflow definitions with agent pipeline configurations
- `workflow_executions`: Individual workflow run instances
- `execution_steps`: Step-by-step execution traces

**Key Operations:**
- Create/edit/delete projects
- Define multi-agent workflows
- Execute workflows with parameter binding
- Track execution status and logs
- Store execution history for audit

---

### 3. Agent System & Orchestration

**Purpose:** Implement specialized AI agents that collaborate to solve complex tasks.

**Agent Types:**

| Agent | Purpose | Responsibilities |
|-------|---------|------------------|
| Planner | Task decomposition | Break complex tasks into subtasks, create execution plan |
| Research | Information gathering | Search documentation, collect knowledge, retrieve context |
| Developer | Code generation | Write code, implement solutions, handle technical tasks |
| Reviewer | Quality assurance | Check code quality, validate solutions, provide feedback |
| Critic | Problem identification | Find issues, suggest improvements, validate assumptions |
| Memory | Conversation persistence | Store conversations, manage embeddings, retrieve context |
| Tool | External integration | Call APIs, run Python, execute calculators, invoke services |
| Documentation | Knowledge capture | Generate README, create API docs, document decisions |

**LangGraph Orchestration:**
- State machine-based workflow execution
- Agent-to-agent message passing
- Conditional routing based on agent outputs
- Error handling and retry logic
- Execution tracing and logging

**Agent Interface:**
```typescript
interface Agent {
  name: string;
  role: string;
  systemPrompt: string;
  model: string;
  tools: Tool[];
  execute(input: AgentInput): Promise<AgentOutput>;
  validate(input: AgentInput): ValidationResult;
}
```

---

### 4. Memory & RAG System

**Purpose:** Enable agents to learn from documents and maintain conversation context.

**Components:**

**Document Processing Pipeline:**
1. Upload: Accept PDF, TXT, DOCX, Markdown, CSV files
2. Extract: Convert documents to plain text
3. Chunk: Split text into semantic chunks (512-1024 tokens)
4. Embed: Generate vector embeddings using LLM
5. Store: Save embeddings in Qdrant vector database
6. Retrieve: Semantic search for relevant context

**Conversation Memory:**
- Store all messages in PostgreSQL
- Maintain conversation context per workflow
- Retrieve relevant past messages for context
- Implement sliding window for context length

**Vector Database (Qdrant):**
- Store document embeddings with metadata
- Support semantic similarity search
- Implement filtering by document/user/project
- Handle vector dimension management

**Context Injection:**
- Retrieve top-K relevant documents for query
- Inject retrieved context into agent prompts
- Track context source for transparency
- Implement re-ranking for relevance

---

### 5. Chat & Real-time Communication

**Purpose:** Enable real-time multi-turn conversations with streaming LLM responses.

**Features:**
- Message persistence in database
- Streaming LLM responses via WebSocket
- Markdown rendering with syntax highlighting
- Conversation history retrieval
- Per-session context management

**Message Flow:**
1. User sends message via chat interface
2. Backend validates input with Zod
3. Retrieve conversation context from database
4. Inject RAG context if available
5. Call LLM with streaming enabled
6. Stream response tokens via WebSocket
7. Store complete message in database
8. Broadcast to connected clients

**WebSocket Protocol:**
```json
{
  "type": "chat:message",
  "data": {
    "id": "msg_123",
    "content": "Hello, how can I help?",
    "role": "assistant",
    "timestamp": 1234567890
  }
}
```

---

### 6. File Management & Secure Storage

**Purpose:** Handle document uploads and serve files securely.

**Upload Flow:**
1. Frontend validates file (type, size)
2. User selects file and submits
3. Backend validates file again (Zod schema)
4. Generate unique file key
5. Upload to S3 storage
6. Save file metadata in database
7. Process file for RAG (if applicable)

**Security Measures:**
- File type validation (whitelist: PDF, TXT, DOCX, MD, CSV)
- File size limits (max 50MB per file)
- Virus scanning (optional integration)
- Signed URLs for secure download
- User ownership verification

**File Storage Schema:**
```typescript
files {
  id: int
  userId: int
  name: string
  fileKey: string (S3 key)
  mimeType: string
  size: int (bytes)
  uploadedAt: timestamp
}
```

---

### 7. Audit & Activity Logging

**Purpose:** Track all system actions for security and compliance.

**Audit Log Schema:**
```typescript
audit_logs {
  id: int
  userId: int
  action: string (create, update, delete, execute, etc.)
  resource: string (project, workflow, agent, file, etc.)
  resourceId: int
  details: JSON (additional context)
  ipAddress: string
  userAgent: string
  createdAt: timestamp
}
```

**Tracked Events:**
- User login/logout
- Project creation/modification
- Workflow execution start/completion
- Agent configuration changes
- File uploads
- Chat messages
- RAG searches
- Error events

---

### 8. Notifications & Alerts

**Purpose:** Notify platform owner of critical events.

**Notification Types:**
- Workflow completion
- Agent failures
- Long-running job completion
- New user registration
- System errors
- Security alerts

**Implementation:**
- Use built-in `notifyOwner()` helper
- Trigger on specific events
- Include relevant context and metadata
- Support multiple notification channels

---

## Database Schema

### Core Tables

**users**
- id (PK)
- openId (unique, from OAuth)
- name, email
- role (enum: admin, user)
- createdAt, updatedAt, lastSignedIn

**projects**
- id (PK)
- userId (FK)
- name, description
- createdAt, updatedAt

**workflows**
- id (PK)
- projectId (FK)
- name, description
- definition (JSON: agent pipeline config)
- status (enum: draft, active, archived)
- createdAt, updatedAt

**agents**
- id (PK)
- projectId (FK)
- name, role
- systemPrompt (text)
- model (string: model ID)
- tools (JSON: tool configurations)
- createdAt, updatedAt

**messages**
- id (PK)
- workflowId (FK)
- agentId (FK, nullable)
- content (text)
- role (enum: user, assistant, system)
- createdAt

**files**
- id (PK)
- userId (FK)
- name, fileKey (S3 key)
- mimeType, size
- uploadedAt

**embeddings**
- id (PK)
- fileId (FK)
- content (text chunk)
- embedding (vector)
- createdAt

**workflow_executions**
- id (PK)
- workflowId (FK)
- status (enum: pending, running, completed, failed)
- startedAt, completedAt
- result (JSON)

**execution_steps**
- id (PK)
- executionId (FK)
- agentId (FK)
- input (JSON)
- output (JSON)
- status (enum: pending, running, completed, failed)
- createdAt

**audit_logs**
- id (PK)
- userId (FK)
- action, resource, resourceId
- details (JSON)
- ipAddress, userAgent
- createdAt

---

## API Contract

### tRPC Procedures

**Authentication**
- `auth.me` - Get current user
- `auth.logout` - Clear session

**Projects**
- `projects.create` - Create new project
- `projects.list` - List user projects
- `projects.get` - Get project details
- `projects.update` - Update project
- `projects.delete` - Delete project

**Workflows**
- `workflows.create` - Create workflow
- `workflows.list` - List workflows
- `workflows.get` - Get workflow details
- `workflows.update` - Update workflow
- `workflows.delete` - Delete workflow
- `workflows.execute` - Execute workflow
- `workflows.getExecutions` - List executions

**Agents**
- `agents.create` - Create agent
- `agents.list` - List agents
- `agents.get` - Get agent details
- `agents.update` - Update agent
- `agents.delete` - Delete agent

**Chat**
- `chat.send` - Send message (returns streaming response)
- `chat.getHistory` - Get conversation history

**Files**
- `files.upload` - Upload file
- `files.list` - List user files
- `files.delete` - Delete file
- `files.getSignedUrl` - Get download URL

**RAG**
- `rag.search` - Search documents
- `rag.getContext` - Get context for workflow

**Audit**
- `audit.getLogs` - Get audit logs
- `audit.getActivityFeed` - Get activity feed

---

## Security Architecture

### Input Validation

All inputs validated using Zod schemas at API boundary:
- String length, format, pattern
- Number ranges and types
- Array item validation
- Nested object validation
- Custom validation rules

### Rate Limiting

Implemented per-route with configurable limits:
- Authentication endpoints: 5 requests per minute
- API endpoints: 100 requests per minute
- File upload: 10 requests per minute
- Chat: 50 requests per minute

### CSRF Protection

- CSRF tokens generated per session
- Tokens validated on state-changing operations
- Token rotation on each request
- SameSite cookie attribute set to "none"

### XSS Protection

- React auto-escapes JSX content
- Markdown rendered safely via sanitization library
- Content Security Policy headers
- No innerHTML usage

### SQL Injection Protection

- All queries use Drizzle ORM parameterized queries
- No string concatenation in SQL
- Input validation before query execution

### Secure File Handling

- File type whitelist validation
- File size limits enforced
- Virus scanning integration (optional)
- Signed URLs with expiration
- User ownership verification

---

## Deployment Architecture

### Local Development
- Docker Compose with PostgreSQL, Qdrant, Redis
- Node.js development server with hot reload
- Vite for frontend bundling

### Production Deployment
- Cloud Run with Node.js runtime
- Managed PostgreSQL database
- Qdrant vector database (self-hosted or managed)
- S3-compatible object storage
- Redis for caching and sessions

### CI/CD Pipeline
- GitHub Actions for automated testing
- Docker image building and pushing
- Automated deployment on main branch
- Environment-specific configurations

---

## Performance Considerations

### Caching Strategy
- Redis for session storage
- Query result caching for frequently accessed data
- Vector search result caching
- Frontend state management with Zustand

### Database Optimization
- Proper indexing on foreign keys
- Pagination for list queries
- Query optimization for RAG searches
- Connection pooling

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization
- Bundle size optimization
- Service worker for offline support

---

## Scalability Roadmap

### Phase 1 (Current)
- Single Node.js instance
- PostgreSQL database
- Qdrant vector store
- S3 storage

### Phase 2
- Horizontal scaling with load balancer
- Database read replicas
- Redis cluster for caching
- Message queue for async tasks

### Phase 3
- Microservices architecture
- Separate services for agents, RAG, chat
- Event-driven architecture
- GraphQL federation

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19, TypeScript, Tailwind CSS | UI and user interaction |
| Frontend Visualization | React Flow, Framer Motion | Agent graph and animations |
| Frontend State | Zustand | Client-side state management |
| Backend | Express, tRPC | API server and RPC framework |
| Backend Agents | LangGraph, LangChain | Agent orchestration |
| Database | PostgreSQL | Persistent data storage |
| Vector Store | Qdrant | Semantic search and embeddings |
| Cache | Redis | Session and query caching |
| Storage | S3/MinIO | File storage |
| LLM | Built-in Manus API | Language model inference |
| Authentication | JWT, OAuth | Secure authentication |
| Validation | Zod | Input validation |
| ORM | Drizzle | Database abstraction |
| Testing | Vitest | Unit and integration tests |
| Deployment | Docker, Cloud Run | Containerization and hosting |

---

## Development Workflow

1. **Feature Planning:** Define requirements and database schema changes
2. **Database Migration:** Create Drizzle schema, generate SQL, apply migration
3. **Backend Implementation:** Write tRPC procedures and business logic
4. **Frontend Implementation:** Build React components and integrate with tRPC
5. **Testing:** Write unit and integration tests
6. **Code Review:** Review code for quality and security
7. **Deployment:** Push to main branch and deploy to production

---

## Error Handling Strategy

### Backend Errors
- Structured error responses with error codes
- Detailed logging for debugging
- User-friendly error messages
- Automatic error recovery where possible

### Frontend Errors
- Error boundaries for React components
- Toast notifications for user feedback
- Fallback UI for error states
- Error logging to backend

### Agent Errors
- Graceful degradation
- Retry logic with exponential backoff
- Error context preservation
- Fallback agent responses

---

## Monitoring & Observability

### Logging
- Structured logging with timestamps
- Log levels: debug, info, warn, error
- Centralized log aggregation
- Log retention policy

### Metrics
- Request latency and throughput
- Error rates and types
- Agent execution times
- Vector search performance
- Database query performance

### Tracing
- Distributed tracing for workflow execution
- Agent-to-agent communication tracing
- Request tracing across services
- Performance bottleneck identification

---

## Security Audit Checklist

- [x] JWT token validation
- [x] Role-based access control
- [x] Input validation with Zod
- [x] Rate limiting on API routes
- [x] CSRF protection
- [x] XSS protection
- [x] SQL injection protection
- [x] Secure file upload validation
- [x] Signed URLs for file access
- [x] Session cookie security
- [x] CORS configuration
- [x] Error message sanitization
- [x] Audit logging
- [x] Secrets management
- [x] HTTPS enforcement

---

## Future Enhancements

1. **Multi-tenancy:** Support multiple organizations
2. **Advanced RAG:** Implement hybrid search, reranking, and query expansion
3. **Agent Learning:** Implement fine-tuning and adaptation
4. **Collaboration:** Real-time collaborative workflow editing
5. **Analytics:** Advanced workflow analytics and insights
6. **Integrations:** Slack, GitHub, Jira, and other platform integrations
7. **Custom Agents:** User-defined agent creation
8. **Model Selection:** Support multiple LLM providers
9. **Workflow Templates:** Pre-built workflow templates
10. **API Access:** Public API for external integrations
