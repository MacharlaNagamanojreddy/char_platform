# CHAR Platform - API Documentation

Complete API reference for the CHAR Platform with tRPC procedures and REST endpoints.

## Base URL

```
https://api.char-platform.com/api
```

## Authentication

All requests require a valid JWT token in the session cookie or Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All responses follow this format:

```json
{
  "data": {},
  "error": null
}
```

Error responses:

```json
{
  "data": null,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

## tRPC Procedures

### Authentication Routes

#### `auth.me`
Get current authenticated user

**Request:**
```typescript
trpc.auth.me.useQuery()
```

**Response:**
```json
{
  "id": 1,
  "openId": "user_123",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

#### `auth.logout`
Logout current user

**Request:**
```typescript
trpc.auth.logout.useMutation()
```

**Response:**
```json
{
  "success": true
}
```

### Projects Routes

#### `projects.create`
Create a new project

**Input:**
```typescript
{
  name: string;
  description?: string;
}
```

**Request:**
```typescript
trpc.projects.create.useMutation({
  name: "My Project",
  description: "Project description"
})
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "name": "My Project",
  "description": "Project description",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

#### `projects.list`
List user's projects

**Input:**
```typescript
{
  limit?: number;
  offset?: number;
}
```

**Response:**
```json
{
  "projects": [
    {
      "id": 1,
      "name": "My Project",
      "description": "Project description",
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

#### `projects.get`
Get project details

**Input:**
```typescript
{
  id: number;
}
```

**Response:**
```json
{
  "id": 1,
  "name": "My Project",
  "description": "Project description",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

#### `projects.update`
Update project

**Input:**
```typescript
{
  id: number;
  name?: string;
  description?: string;
}
```

#### `projects.delete`
Delete project

**Input:**
```typescript
{
  id: number;
}
```

### Workflows Routes

#### `workflows.create`
Create a new workflow

**Input:**
```typescript
{
  projectId: number;
  name: string;
  definition: {
    agents: Array<{
      id: number;
      order: number;
      config?: Record<string, any>;
    }>;
  };
}
```

#### `workflows.list`
List project workflows

**Input:**
```typescript
{
  projectId: number;
  limit?: number;
  offset?: number;
}
```

#### `workflows.execute`
Execute a workflow

**Input:**
```typescript
{
  id: number;
  input: string;
}
```

**Response:**
```json
{
  "executionId": 1,
  "status": "running",
  "startedAt": "2026-01-15T10:00:00Z"
}
```

### Agents Routes

#### `agents.create`
Create a new agent

**Input:**
```typescript
{
  projectId: number;
  name: string;
  role: "planner" | "research" | "developer" | "reviewer" | "critic" | "memory" | "tool" | "documentation";
  systemPrompt?: string;
  model?: string;
  tools?: string[];
}
```

#### `agents.list`
List project agents

**Input:**
```typescript
{
  projectId: number;
  limit?: number;
  offset?: number;
}
```

#### `agents.get`
Get agent details

**Input:**
```typescript
{
  id: number;
}
```

#### `agents.update`
Update agent configuration

**Input:**
```typescript
{
  id: number;
  name?: string;
  systemPrompt?: string;
  model?: string;
  tools?: string[];
}
```

#### `agents.delete`
Delete agent

**Input:**
```typescript
{
  id: number;
}
```

### Chat Routes

#### `chat.send`
Send a chat message

**Input:**
```typescript
{
  workflowId: number;
  content: string;
  context?: {
    fileIds?: number[];
  };
}
```

**Response:**
```json
{
  "id": 1,
  "role": "assistant",
  "content": "Response text",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

#### `chat.getHistory`
Get chat history

**Input:**
```typescript
{
  workflowId: number;
  limit?: number;
  offset?: number;
}
```

**Response:**
```json
{
  "messages": [
    {
      "id": 1,
      "role": "user",
      "content": "Message text",
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

### Files Routes

#### `files.list`
List uploaded files

**Input:**
```typescript
{
  limit?: number;
  offset?: number;
}
```

**Response:**
```json
{
  "files": [
    {
      "id": 1,
      "name": "document.pdf",
      "mimeType": "application/pdf",
      "size": 1024,
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

#### `files.delete`
Delete a file

**Input:**
```typescript
{
  id: number;
}
```

### Audit Routes

#### `audit.getLogs`
Get audit logs

**Input:**
```typescript
{
  action?: string;
  resource?: string;
  limit?: number;
  offset?: number;
}
```

**Response:**
```json
{
  "logs": [
    {
      "id": 1,
      "userId": 1,
      "action": "create",
      "resource": "project",
      "details": {},
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

## REST Endpoints

### File Upload

**POST** `/files/upload`

Upload a file for RAG processing

**Headers:**
```
Content-Type: multipart/form-data
```

**Body:**
```
file: <binary file data>
```

**Response:**
```json
{
  "id": 1,
  "name": "document.pdf",
  "fileKey": "user_1/document_abc123.pdf",
  "url": "/manus-storage/user_1/document_abc123.pdf",
  "size": 1024,
  "mimeType": "application/pdf"
}
```

### File Delete

**DELETE** `/files/:fileId`

Delete an uploaded file

**Response:**
```json
{
  "success": true
}
```

## WebSocket Events

### Connection

```javascript
const ws = new WebSocket('wss://api.char-platform.com/ws');

ws.addEventListener('open', () => {
  ws.send(JSON.stringify({
    type: 'auth',
    token: 'jwt_token'
  }));
});
```

### Workflow Execution Update

```json
{
  "type": "workflow.update",
  "executionId": 1,
  "status": "running",
  "step": {
    "agentId": 1,
    "input": "Task input",
    "output": "Agent output"
  }
}
```

### Chat Message

```json
{
  "type": "chat.message",
  "workflowId": 1,
  "role": "assistant",
  "content": "Message content",
  "streaming": false
}
```

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| UNAUTHORIZED | 401 | Authentication required |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource already exists |
| UNPROCESSABLE_ENTITY | 422 | Invalid input data |
| TOO_MANY_REQUESTS | 429 | Rate limit exceeded |
| INTERNAL_SERVER_ERROR | 500 | Server error |

## Rate Limiting

API endpoints are rate-limited:

- **General endpoints**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **File upload**: 10 requests per hour
- **Workflow execution**: 50 requests per hour

Rate limit headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2026-01-15T10:15:00Z
```

## Examples

### Create Project and Workflow

```typescript
// Create project
const project = await trpc.projects.create.mutate({
  name: "AI Research",
  description: "Research project"
});

// Create agents
const planner = await trpc.agents.create.mutate({
  projectId: project.id,
  name: "Planner",
  role: "planner",
  systemPrompt: "You are a planning expert"
});

const researcher = await trpc.agents.create.mutate({
  projectId: project.id,
  name: "Researcher",
  role: "research",
  systemPrompt: "You are a research expert"
});

// Create workflow
const workflow = await trpc.workflows.create.mutate({
  projectId: project.id,
  name: "Research Workflow",
  definition: {
    agents: [
      { id: planner.id, order: 1 },
      { id: researcher.id, order: 2 }
    ]
  }
});

// Execute workflow
const execution = await trpc.workflows.execute.mutate({
  id: workflow.id,
  input: "Research topic: AI safety"
});
```

### Upload Document and Chat

```typescript
// Upload document
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const file = await fetch('/api/files/upload', {
  method: 'POST',
  body: formData
}).then(r => r.json());

// Send chat message with document context
const message = await trpc.chat.send.mutate({
  workflowId: workflow.id,
  content: "Summarize the uploaded document",
  context: {
    fileIds: [file.id]
  }
});
```

## SDK Usage

### JavaScript/TypeScript

```typescript
import { trpc } from '@/lib/trpc';

// Query data
const { data: user } = trpc.auth.me.useQuery();

// Mutate data
const createProject = trpc.projects.create.useMutation({
  onSuccess: (data) => {
    console.log('Project created:', data);
  },
  onError: (error) => {
    console.error('Error:', error.message);
  }
});

await createProject.mutateAsync({
  name: "New Project"
});
```

## Support

For API questions or issues:
- Documentation: https://docs.char-platform.com
- Support: support@char-platform.com
- Issues: https://github.com/MacharlaNagamanojreddy/CHAR/issues
