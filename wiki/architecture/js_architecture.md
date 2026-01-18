# Node.js Metadata Server Architecture

The Node.js server is the central nervous system of the application. It acts as a RESTful API gateway, handling all business logic, user authentication, and metadata management. It orchestrates interactions between the frontend clients, the MongoDB database, and the C++ storage server, but never handles raw file content itself.

---

## Architectural Pattern

The server is built using a classic **Model-View-Controller (MVC)**-like pattern, which provides a clear separation of concerns:

-   **Models**: Mongoose schemas that define the structure of data in MongoDB. They are the single source of truth for data shape and validation.
-   **Routes**: Express router files that define the API endpoints. Their sole responsibility is to receive HTTP requests and direct them to the appropriate controller function.
-   **Controllers**: The layer that processes incoming requests and formats outgoing responses. Controllers extract data from a request, call services to perform the required actions, and then construct the HTTP response to send back to the client. They act as a thin layer between the HTTP transport and the application's business logic.
-   **Services**: This layer contains the core business logic. Services are responsible for querying the database (via Models), performing calculations, enforcing permissions, and communicating with the C++ storage server. They encapsulate the "how" of the application's functionality.

![JS WEB Server Architecture](../../image/diagram-web-server.png)

---

## Core Technologies

-   **Node.js & Express.js**: The runtime environment and web framework used to build the robust and scalable RESTful API.
-   **Mongoose**: An Object Data Modeling (ODM) library for MongoDB. It provides a straightforward, schema-based solution to model application data, including type casting, validation, and business logic hooks.
-   **JSON Web Token (JWT)**: Used for implementing stateless, token-based authentication. A middleware validates these tokens on protected routes to ensure secure access.

---

## Request Handling Flow

A typical API request flows through the application in the following sequence:

1.  **Entry**: An HTTP request first hits `server.js`, where the main Express application is configured.
2.  **Global Middleware**: The request passes through global middleware, such as `express.json()` for parsing the request body.
3.  **Routing**: The Express router matches the request path to a specific route defined in the `routes/` directory.
4.  **Authorization (If Protected)**: If the route is protected, it first passes through the `authorization` middleware, which verifies the JWT from the `Authorization` header. If the token is invalid or missing, the request is rejected with a `401 Unauthorized` status.
5.  **Controller**: The route handler directs the request to a function within a `controller`. This function is responsible for validating and extracting any necessary parameters from the request object.
6.  **Service**: The controller calls the relevant method(s) in a `service` file, passing the extracted data.
7.  **Data Interaction**: The service executes the core business logic. It uses Mongoose `models` to interact with the MongoDB database and may communicate with the C++ storage server via the `communicationModule` for file-content-related metadata.
8.  **Response**: The service returns its result to the controller, which then formats the final HTTP response and sends it back to the client.

---

## Directory Structure

The `src/javascript/` directory is organized to reflect the MVC pattern and separation of concerns:

-   `server.js`: The main entry point of the application.
-   `connections/`: Modules for managing connections to external services (MongoDB and the C++ TCP server).
-   `controllers/`: Handles the request/response cycle and connects routes to services.
-   `middleware/`: Contains custom Express middleware, primarily for JWT-based authorization.
-   `models/`: Mongoose schemas that define the data structures for the `Users` and `Files` collections in MongoDB.
-   `routes/`: Defines all API endpoints and maps them to controller functions.
-   `services/`: Encapsulates all business logic, database queries, and interactions with the C++ server.

---

## API Endpoint Reference

The following is a list of the primary API endpoints exposed by the server.

```
// --- Authentication ---
GET    /api/auth/check                     // Verifies the current user's JWT
POST   /api/tokens                         // Login a user and receive a JWT

// --- User Management ---
POST   /api/users                          // Register a new user
GET    /api/users/username/:username       // Find a user by their exact username
GET    /api/users/:id                      // Get public details for a user

// --- File & Folder Operations ---
GET    /api/files?view=[home|favorite|recent|shared|trash] // Get items for a specific view
POST   /api/files                          // Create a new file or directory
GET    /api/files/:id                      // Get details and content for a specific file/folder
PATCH  /api/files/:id                      // Update an item (rename, move, favorite, trash)
DELETE /api/files/:id                      // Permanently delete an item from the trash

// --- Permissions Management ---
GET    /api/files/:id/permissions          // Get all permission entries for an item
POST   /api/files/:id/permissions          // Grant a user new permissions for an item
PATCH  /api/files/:id/permissions/:pId     // Update a user's permissions on an item
DELETE /api/files/:id/permissions/:pId     // Revoke a user's permissions from an item

// --- Search ---
GET    /api/search/:query                  // Search for files and folders by name or content
```
