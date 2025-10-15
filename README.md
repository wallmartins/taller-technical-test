# GraphQL API Server - Taller Technical Test

Minimal GraphQL API server with automated tests covering functionality, performance, and security.

## Stack

- TypeScript
- Node.js
- Apollo Server
- Jest

## Structure

```
src/
├── server.ts          # Apollo Server setup
├── schema.ts          # GraphQL type definitions
├── resolvers.ts       # Query resolvers with validation
├── types.ts           # Shared TypeScript interfaces
├── logger.ts          # Structured logging utility
├── test-setup.ts      # Jest configuration for suppressing console output
└── tests/
    └── api-test.ts    # Comprehensive test suite
```

## Features

### API

- `getUser(id: ID!)` - Fetch user by ID
- `listUsers(limit: Int)` - List users with optional limit

### Implementation Highlights

- **Type Safety**: End-to-end TypeScript with type inference
- **Input Validation**: Negative limit rejection
- **Observability**: Structured JSON logging
- **Security**: XSS protection via GraphQL type system
- **Performance**: <100ms response times

### Tests (13 total)

**Functionality**

- User retrieval by ID
- Null handling for non-existent users
- Listing with optional limit
- GraphQL error handling

**Input Validation**

- Negative limit rejection
- Empty ID handling
- Special character sanitization

**Performance**

- Response time benchmarks
- Concurrent request handling
- Query optimization validation

**Security**

- Query depth attack prevention
- Type validation
- Input sanitization

## Usage

### Install

```bash
npm install
```

### Run Server

```bash
npm run dev
```

Server starts at `http://localhost:4001`

### Run Tests

```bash
npm test
```

Tests run with suppressed console output for cleaner test results. All `console.log`, `console.warn`, and `console.error` calls are mocked during test execution.

### Example Queries

**Get User**

```graphql
query GetUser($id: ID!) {
  getUser(id: $id) {
    id
    name
    email
    age
  }
}
```

**List Users**

```graphql
query ListUsers($limit: Int) {
  listUsers(limit: $limit) {
    id
    name
    email
  }
}
```

## Code Quality

- No `any` types
- Named exports only
- Descriptive naming
- Early returns
- Flat code structure
- 80% test coverage threshold

## Logging

Structured JSON logs with timestamps:

```json
{
  "timestamp": "2025-10-15T19:46:00.043Z",
  "level": "info",
  "message": "Fetching user",
  "userId": "1"
}
```
