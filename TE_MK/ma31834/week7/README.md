# Distributed Systems — Microservices and Security

## System Architecture

The following diagram illustrates the architecture of our
distributed system and the relationships between its components.

![System Architecture](images/architecture.png)

## 1. Microservices Architecture

Microservices architecture divides an application into smaller, independent services. Each service has its own responsibility, runs on a separate port and can operate independently.

In our project, we have six applications:

| Application | Port | Responsibility |
|---|---|---|
| Student Microservice | 3000 | Manages students |
| Authentication Service | 3001 | Authenticates users and generates JWT tokens |
| Course Microservice | 3002 | Manages courses |
| Enrollment Microservice | 3003 | Manages student enrollments |
| API Gateway | 3008 | Receives and forwards client requests |
| Service Registry | 4000 | Stores service names and addresses |

### Database per Service

Each business microservice has its own SQLite database. Students, courses and enrollments are stored separately rather than in one shared database.

### Inter-service Communication

Microservices communicate with each other using HTTP requests (REST APIs).

For example, when creating an enrollment, the Enrollment Microservice communicates with the Student and Course microservices to check whether the student and course exist. If both exist, the enrollment is saved in its own database.

## 2. API Gateway

The **API Gateway** provides a single entry point for clients. Instead of the client knowing the location of every microservice, it only needs to know the location of the Gateway.

Without an API Gateway, the client communicates directly with each microservice.

With an API Gateway, the client sends requests to port 3008, and the Gateway forwards them to the appropriate microservice.

The main responsibilities of our API Gateway are:

- Receiving client requests.
- Discovering microservice addresses.
- Forwarding requests to the appropriate microservice.
- Verifying JWT tokens.
- Returning responses to the client.
- Handling service failures.

## 3. Service Registry

The **Service Registry** stores the names and locations of our microservices.

Instead of the API Gateway having hardcoded addresses for every microservice, it can ask the Service Registry where a particular service is located.

In our implementation, the registered services are stored in a JavaScript object in memory, not in a database.

If the Service Registry is restarted, the services must be registered again.

### Service Registration

Service Registration is the process of adding a microservice's name and address to the Service Registry.

We manually register our services using Postman by sending a POST request to `/register`.

### Service Discovery

Service Discovery is the process of finding a microservice's address using its registered name.

For example, when the API Gateway needs to communicate with the Student Microservice, it asks the Service Registry for the address of `student-service`.

The Service Registry returns `http://localhost:3000`.

### Difference between the concepts

| Concept | Purpose |
|---|---|
| Service Registry | Stores service addresses. |
| Service Registration | Adds services to the registry. |
| Service Discovery | Finds the address of a registered service. |

### Service Registry endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register` | Registers a service |
| GET | `/services` | Returns all registered services |
| GET | `/discover/:name` | Returns the address of a specific service |

## 4. Generic Service Proxy

The **Generic Service Proxy** is a reusable function inside the API Gateway that forwards requests to different microservices.

When the Gateway receives a request, the proxy:

1. Discovers the microservice's address.
2. Builds the destination URL.
3. Forwards the HTTP request to the microservice.
4. Receives the response.
5. Returns the response to the client.

It is called generic because the same function can be used for different microservices without repeating the forwarding logic.

## 5. Authentication Service

The **Authentication Service** is responsible for verifying login credentials and generating a JWT token when a user successfully logs in.

The user sends a username and password. The Authentication Service checks whether the credentials match an existing user.

If the credentials are correct, it generates a JWT token and returns it to the client. Otherwise, it rejects the request.

In our practical example, the users are stored in a JavaScript array instead of a database.

## 6. JWT (JSON Web Token)

**JWT (JSON Web Token)** is a signed token used to verify a user's identity.

When a user successfully logs in, the Authentication Service generates a token. The user then includes this token when sending requests to protected endpoints.

The token contains information about the user, such as their ID, username and role.

Two important functions are used:

| Function | Purpose |
|---|---|
| `jwt.sign()` | Generates a signed JWT token. |
| `jwt.verify()` | Verifies whether the JWT token is valid. |

The Authentication Service generates the token, while the API Gateway verifies it. Both use the same secret key.

In our implementation, the token expires after one hour.

## 7. Authentication Middleware

A **middleware** is a function that executes between receiving a request and processing it.

In our case, the authentication middleware checks whether the user is authenticated before allowing the request to reach a microservice.

The middleware extracts the token from the Authorization header and verifies it.

- If the token is valid, `next()` allows the request to continue.
- If the token is missing, invalid or expired, the Gateway returns `401 Unauthorized`.

### Public and Protected Routes

| Route | Type |
|---|---|
| `/api/auth` | Public |
| `/api/students` | Protected |
| `/api/courses` | Protected |
| `/api/enrollments` | Protected |

The authentication route is public because the user needs to log in before receiving a token.

The other Gateway routes are protected because they require a valid JWT token.

## 8. Service Failure Handling

In a distributed system, a microservice may become unavailable while the other applications continue running.

Our API Gateway uses a `try-catch` block to handle communication failures. It also uses a five-second timeout to avoid waiting indefinitely for a microservice to respond.

If a microservice is unavailable, the Gateway returns `503 Service Unavailable` instead of crashing.

When the microservice becomes available again, requests can continue normally.

This demonstrates failure handling and service recovery, but it is not a complete Circuit Breaker implementation.

## 9. How the Complete System Works

### Authentication process

1. The client sends login credentials to the API Gateway.
2. The Gateway discovers the Authentication Service through the Service Registry.
3. The Gateway forwards the login request.
4. The Authentication Service verifies the credentials and generates a JWT token.
5. The token is returned to the client.

### Accessing a protected microservice

1. The client sends a request to the API Gateway with the JWT token.
2. The authentication middleware verifies the token.
3. The Gateway asks the Service Registry for the microservice's address.
4. The Generic Service Proxy forwards the request.
5. The microservice processes the request and returns a response.
6. The Gateway returns the response to the client.

## 10. Testing with Postman

We used Postman to test the functionality of our distributed system.

| Test | HTTP Status |
|---|---|
| Retrieve students | 200 OK |
| Retrieve courses | 200 OK |
| Create an enrollment | 201 Created |
| List registered services | 200 OK |
| Discover a service | 200 OK |
| Access a protected route without a token | 401 Unauthorized |
| Successful login and JWT generation | 200 OK |
| Access a protected route with a valid token | 200 OK |
| Access an unavailable microservice | 503 Service Unavailable |
| Access a restarted microservice | 200 OK |

Screenshots of the tests are stored in the `evidence` folder.