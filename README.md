# Drive_Server

Google Drive server project for Full-Stack Course

This is the UML diagram of the project's architecture, reflecting the client-web_server-file_server interaction.
![UML Diagram](./image/system_arch.png)
This is the UML diagram for the file server.
![UML Diagram](./image/file_server.png)
This is the UML diagram for the web server.
![UML Diagram](./image/js_server.png)

---

## Overview

This project extends the file server from Assignment 2 by introducing a Node.js web server implemented in an MVC architecture, which exposes a RESTful HTTP API that consumes and returns JSON exclusively. The web server handles user authentication, file management, permissions, and search operations through clearly defined routes, where each route is mapped to a dedicated controller that delegates the business logic to the appropriate service layer. When required, the service layer communicates with the file server from Assignment 2 by opening a TCP socket as a client, executing file-related operations transparently. In parallel, the original file server was refactored from a thread-per-client model to a thread pool architecture, where client requests are enqueued as tasks and processed by a fixed number of worker threads managed by PollThreadExecutioner, enabling efficient concurrency, controlled resource usage, and graceful shutdown. This design fully complies with the assignment requirements, supports concurrent HTTP and TCP interactions, and is fully containerized using Docker and Docker Compose for consistent deployment and testing.

---

## Command / Request Handling

- Client commands are received via HTTP requests using standard REST methods (GET, POST, PATCH, DELETE).
- All incoming data is provided in JSON format.
- Requests are validated and parsed, including required headers and request body fields.
- Each request is routed based on its API endpoint and HTTP method.
- The appropriate controller is selected to handle the requested operation according to the assignment specifications.

---

## Project Structure

```bash
Drive_Server/
│
├── src/                    # Source code
│   ├── javascript/         # Node.js Web Server source code (MVC)
│   │   ├── server.js       # Web server entry point
│   │   ├── package.json    # Node.js dependencies
│   │   ├── package-lock.json 
│   │   │
│   │   ├── routes/                         # API route definitions
│   │   │   ├── fileRoutes.js               # Routes for file operations
│   │   │   ├── userRoutes.js               # Routes for user sign up
│   │   │   ├── permissionsRoutes.js        # Routes for file permissions
│   │   │   ├── tokenRoutes.js              # Routes for user authentication
│   │   │   └── searchRoutes.js             # Routes for search functionality
│   │   ├── controllers/                    # Request handlers
│   │   │   ├── fileController.js           # Handles file requests
│   │   │   ├── userController.js           # Handles user requests
│   │   │   ├── permissionsController.js    # Handles permission requests
│   │   │   ├── tokenController.js          # Handles token requests
│   │   │   └── searchController.js         # Handles search requests
│   │   ├── models/                         # Data models
│   │   │   ├── File.js                     # File model
│   │   │   ├── FileSystem.js               # File system model
│   │   │   └── User.js                     # User model
│   │   └── services/                       # Business logic
│   │       ├── FileService.js              # Handles file-related operations
│   │       ├── communicationModule.js      # Handles TCP communication with the file server
│   │       ├── UserService.js              # Handles user-related operations
│   │       └── PermissionsService.js       # Handles permission-related operations
│   ├── App.cpp             # Main application logic for command processing
│   ├── App.h
│   ├── main.cpp            # Server entry point, initializes TCP server and commands
│   │
│   ├── ICommand.h          # Interface for all commands
│   ├── AddCommand.cpp      # Handles 'add' (POST) operation
│   ├── AddCommand.h
│   ├── GetCommand.cpp      # Handles 'get' operation
│   ├── GetCommand.h
│   ├── SearchCommand.cpp   # Handles 'search' operation
│   ├── SearchCommand.h
│   ├── DeleteCommand.cpp   # Handles 'delete' operation
│   ├── DeleteCommand.h
│   │
│   ├── ICompressor.h       # Interface for compression algorithms
│   ├── RLECompressor.cpp   # Run-Length Encoding implementation
│   ├── RLECompressor.h
│   │
│   ├── IFileManeger.h      # Interface for file system operations
│   ├── LocalFileManeger.cpp# Local file system manager (Singleton)
│   ├── LocalFileManeger.h
│   │
│   ├── IInputDevice.h      # Interface for input handling
│   ├── SocketInput.cpp     # Socket-based input implementation
│   ├── SocketInput.h
│   ├── CLIInput.cpp        # Command Line Interface input (for local testing)
│   ├── CLIInput.h
│   │
│   ├── IOutputDevice.h     # Interface for output handling
│   ├── SocketOutput.cpp    # Socket-based output implementation
│   ├── SocketOutput.h
│   ├── CLIOutput.cpp       # Command Line Interface output (for local testing)
│   ├── CLIOutput.h
│   │
│   ├── IExecutioner.h              # Interface for task execution (threading)
│   ├── SimpleExecutioner.cpp       # Thread-per-client execution strategy
│   ├── SimpleExecutioner.h
│   ├── PollThreadExecutioner.cpp   # Thread pool execution strategy
│   ├── PollThreadExecutioner.h 
│   │
│   ├── TcpServer.cpp       # Multi-threaded TCP server implementation
│   ├── TcpServer.h
│   │
│   ├── Utilities.cpp       # Helper functions (tokenizing, string manipulation)
│   └── Utilities.h
│
├── tests/                  # GoogleTest test suite for the server
├── clients/                # C++ and Python client source code
│   ├── mainClient.cpp
│   └── mainClient.py
│
├── docker-compose.yml      # Main Docker Compose file to orchestrate all services
├── Dockerfile.program      # Dockerfile for the C++ server
├── Dockerfile.javascript   # Dockerfile for the Node.js web server
├── Dockerfile.client-cpp   # Dockerfile for the C++ client
├── Dockerfile.client-python# Dockerfile for the Python client
├── Dockerfile.tests        # Dockerfile for compiling & running the test suite
│
├── api_examples.md         # Documentation for API usage
├── image/                  # UML diagrams and screenshots for README
├── CMakeLists.txt          # Main CMake build script
└── README.md               # This file
```

## How to Run

### Running with Docker

You can build and run just the file server using Docker.

**1. Build the server image:**

```bash
docker build -f Dockerfile.program -t drive-server .
```

![Server Build Output](./image/build.jpg)

**2. Run the server container:**

```bash
docker run -p 8080:8080 -e DRIVE=/tmp/drive drive-server
```

### Running with Docker Compose (Full Project)

The entire project, including the web server, file server and tests, is managed with Docker Compose.

**1. Build all services:**

```bash
docker-compose build
```

![dockerbuild](./image/dockerbuild.png)

**2. Run the server:**
This command starts the server in the background.

```bash
docker-compose up
```

![dockerup](./image/dockerup.png)
![tests](./image/testexample.png)

### Compiling and Running Locally (Without Docker)

You can also compile and run the file server directly on your local machine.

**1. Compile the server:**

```bash
g++ -std=c++17 src/*.cpp -o DriveServer
```

**2. Set the environment variable:**

```bash
export DRIVE=/path/to/your/drive/folder
```

**3. Run the server:**
The server requires the port number as an argument.

```bash
./DriveServer 8080
```

### Running the Web Server Locally (Without Docker)

You can also run the web server directly on your local machine.

**1. Install dependencies:**

```bash
cd server 
npm install
```

**2. Set the environment variable:**

```bash
export PORT=3000
export FILE_SERVER_HOST=127.0.0.1
export FILE_SERVER_PORT=8080 
```

**3. Run the web server:**

```bash
npm start
```

## Program Usage and Flow

The system follows a structured flow for every request:

1. **HTTP Request**:  
   The client sends an HTTP request (with JSON body if applicable) to the Node.js Web Server.

2. **Routing**:  
   The server routes the request to the appropriate **Controller** based on the URL and HTTP method defined in the **Routes**.

3. **Controller Processing**:  
   The Controller validates the input and delegates the task to the specific **Service**.

4. **Service Logic & TCP Communication**:  
   The Service executes the business logic. If the operation involves physical file storage or retrieval, the Service opens a TCP socket connection to the C++ File Server and sends the command.

5. **Response**:  
   The Service processes the result, and the Controller sends a JSON response back to the client.

---

## Server Flow and Available API Routes and Responses

The web server exposes a RESTful JSON API under `/api/` (requests and responses are JSON).

### Logged in users

Note that all API's that require logged in user are API's that require:

```bash
-H "x-user-id: <owner_id>" 
```

---

### `POST /api/users`

- **Description:** Creates a new user (registration).
- **Body (JSON):** user fields (username, password, name, image).
- **Success Response:** `201 Created` (with `Location: /api/users/<id>`).
- **Failure Response:** `400 Bad Request` (missing/invalid fields).
- **Usage Example:** Create a user. We'll refer to their ID as `<owner_id>`.

```bash
curl -i -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{"username": <username>, 
"password": <password>, 
"name": <name of user>, 
[optional] "image": <image url>}'
```

![Create user](./image/createusers.png)

---

### `GET /api/users/:id`

- **Description:** Returns user details for the given user id (username, name, image).
- **Success Response:** `200 OK` (JSON user object).
- **Failure Response:** `404 Not Found`.
- **Usage Example:** Retrieve details of a user.

```bash
curl -i -X GET http://localhost:3000/api/users/<user_id>
```

---

### `POST /api/tokens`

- **Description:** Login endpoint. Receives username + password and returns the user id on success.
- **Body (JSON):** `{ "username": "...", "password": "..." }`
- **Success Response:** `200 OK` (JSON containing user id).
- **Failure Response:** `400 Bad Request` (missing/invalid fields) or `404 Not Found` (user not found).
- **Usage Example:** Retrives the user id of the logged in user based on username and password.

```bash
curl -i -X POST http://localhost:3000/api/tokens \
-H "Content-Type: application/json" \
-d '{"username": <username>, "password": <password>}'
```

![Login](./image/userlogin.png)

---

### `GET /api/files`

- **Description:** Returns the list of all files/directories of the user at the top level (`root` / `/`).
- **Success Response:** `200 OK` (JSON array).
- **Usage Example:** Get all files in the root directory.

```bash
curl -i -X GET http://localhost:3000/api/files
```

![Get files](./image/getfilesempty.png)

---

### `POST /api/files`

- **Description:** Creates a new file or directory.
- **Body (JSON):** metadata such as `name`, `type` (`file`/`dir`), `parentId` and `content` for files.
- **Success Response:** `201 Created` (with `Location: /api/files/<id>`).
- **Failure Response:** `400 Bad Request` (missing field).
- **Usage Example:** The owner creates a file. Note that now on we'll refer to the file or directory's ID from the response as `<file_id>`.
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"name": <file name>, 
[optional - file if not specified] "type": <file/dir>, 
[optional] "parentId": <parent id>, 
"content": <content for files only>}'
```

![Create file](./image/createfile.png)

---

### `GET /api/files/:id`

- **Description:** Returns details of a file/directory by id.
- **Success Response:** `200 OK` (JSON object).
- **Failure Response:** `404 Not Found`.
- **Usage Example:** Retrieve the metadata and content for `<file_id>`.
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X GET http://localhost:3000/api/files/<file_id> \
-H "x-user-id: <owner_id>" 
```

![Get file](./image/getfile.png)

---

### `PATCH /api/files/:id`

- **Description:** Updates a file/directory metadata (e.g., rename, move by changing `parentId`).
- **Success Response:** `204 No Content`.
- **Failure Response:** `404 Not Found` (id not found) or `400 Bad Request` (missing field or invalid).
- **Usage Example:** Update one or more fields of the file or directory.
You may update: parentId, name and content.
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X PATCH http://localhost:3000/api/files/<file_id> \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" 
-d '{"updatedfield": <value>}'
```

![Update file](./image/patchfile.png)

---

### `DELETE /api/files/:id`

- **Description:** Deletes a file/directory by id.
- **Success Response:** `204 No Content`.
- **Failure Response:** `404 Not Found`.
- **Usage Example:** Delete a file or recursively delete a directory
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X DELETE http://localhost:3000/api/files/<file_id> \
-H "x-user-id: <owner_id>" 
```

![Delete file](./image/deletefile.png)

---

### `GET /api/files/:id/permissions`

- **Description:** Returns all permission entries for the given file/directory.
- **Success Response:** `200 OK` (JSON array/object).
- **Usage Example:** Retrieve all permissions of a file or directory.
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X GET http://localhost:3000/api/files/<file_id>/permissions \
-H "x-user-id: <owner_id>"
```

![Get permissions](./image/getpermissions.png)

---

### `POST /api/files/:id/permissions`

- **Description:** Creates a permission entry for the given file/directory.
- **Body (JSON):** permission payload (e.g., grantee id + permissions array).
- **Success Response:** `201 Created`.
- **Failure Response:** `400 Bad Request` / `404 Not Found`.
- **Usage Example:** The owner (the one who created the file) gives the grantee read write access (`[read, write]`).
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X POST http://localhost:3000/api/files/<file_id>/permissions \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"pId": "<user id of grantee>", "permissions": [boolean, boolean]}'
```

![Create permission](./image/setpermissions.png)

---

### `PATCH /api/files/:id/permissions/:pId`

- **Description:** Updates a specific permission entry (`pId`).
- **Success Response:** `204 No Content`.
- **Failure Response:** `404 Not Found`.
- **Usage Example:** The owner (the one who created the file) updates the grantee's access to read-write (`[read, write]`).
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X PATCH http://localhost:3000/api/files/<file_id>/permissions/<grantee_id> \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"permissions": [boolean, boolean]}'
```

![Update permission](./image/patchpermissions.png)

---

### `DELETE /api/files/:id/permissions/:pId`

- **Description:** Deletes a specific permission entry (`pId`).
- **Success Response:** `204 No Content`.
- **Failure Response:** `404 Not Found`.
- **Usage Example:** The owner (the one who created the file) revokes the grantee's permissions for the file.
- **Note:** Expects a logged in user id to be sent via header.

```bash
curl -i -X DELETE http://localhost:3000/api/files/<file_id>/permissions/<grantee_id> \
-H "x-user-id: <owner_id>"
```

![Delete permission](./image/deletepermission.png)

---

### `GET /api/search/:query`

- **Description:** Searches for `query` in both node names and file contents, returning matching files/directories.
- **Success Response:** `200 OK` (JSON array; empty array if no matches).
- **Usage Example:** Returns all files and dirctories that include <query> in their name or content.

```bash
curl -i -X GET http://localhost:3000/api/search/<query>
```

---

### Notes (Integration with Assignment 2)

- Some operations require contacting the Assignment 2 file server: the web server opens a TCP socket to it as a client.

---

## Key Components

### Web Server (Node.js)

- **`Routes`**: Define the API endpoints and map them to specific controllers.
- **`Controllers`**: Handle the HTTP request lifecycle, input validation, and response formatting.
- **`Services`**: Encapsulate business logic and manage TCP communication with the C++ File Server.
- **`communicationModule`**: A dedicated service for handling raw TCP socket operations.

---

### File Server (C++)

- **`TcpServer`**: The main server class that listens for and accepts incoming TCP connections from the Web Server.
- **`App`**: The core application logic that parses client input and dispatches commands.

---

## Interfaces (SOLID Design)

- **`ICommand`**: The interface for all commands, allowing new commands to be added easily (Open/Closed Principle).
- **`IInputDevice` / `IOutputDevice`**: Abstract away the I/O mechanism, allowing the app to seamlessly use either sockets or the console.
- **`IExecutioner`**: An interface for the threading model, which dictates how client connections are handled.
- **`IFileManeger`**: An interface for all file system operations, abstracting away the underlying file storage.
- **`ICompressor`**: An interface for compression, allowing different compression algorithms to be used.

---

## Concrete Implementations

### Commands

- **`AddCommand` (`POST`)**: Adds a file to the drive.
- **`GetCommand` (`GET`)**: Retrieves a file from the drive.
- **`DeleteCommand` (`DELETE`)**: Deletes a file from the drive.
- **`SearchCommand` (`SEARCH`)**: Searches for text in filenames and content.

### Execution & I/O

- **`SimpleExecutioner`**: A thread-per-client executioner.
- **`PollThreadExecutioner`**: A thread pool executioner for efficient concurrency.
- **`SocketInput` / `SocketOutput`**: Handle I/O over TCP sockets.

### File Management & Compression

- **`LocalFileManeger`**: A singleton that manages files on the local disk.
- **`RLECompressor`**: Implements a simple Run-Length Encoding compression algorithm.

---

## Design and Architecture

The Drive Server project is built with a strong emphasis on modularity, extensibility, and maintainability, adhering closely to **SOLID principles** through an interface-driven design.

---

### Key Architectural Concepts

#### Interface Segregation Principle (ISP) & Dependency Inversion Principle (DIP)

- The core functionality is abstracted behind interfaces suchs as `ICommand`, `IInputDevice`, `IOutputDevice`, `ICompressor`, `IFileManeger`, and `IExecutioner`.
- This ensures that high-level modules (like the `App` class and `TcpServer`) depend on abstractions, not concrete implementations.
- This design allows for easy swapping of components (e.g., changing compression algorithms, switching between console and socket I/O, or replacing the threading model) without altering the core application logic.

---

#### Open/Closed Principle (OCP)

- The system is designed to be **open for extension but closed for modification**.
- New commands can be added, and existing functionality can be enhanced (e.g., output formats) without requiring changes to existing, tested code.
- This is primarily achieved through the `ICommand` interface and the command dispatch mechanism.

---

#### Single Responsibility Principle (SRP)

- Each class or module has a single, well-defined responsibility.
- For example, `IInputDevice` is solely responsible for receiving input, `ICompressor` for compression, and each `XCommand` class for executing its specific operation.

---

## Multi-threading Model

The server is designed to handle multiple client connections concurrently to provide a responsive experience:

- **`TcpServer`**: Listens for incoming client connections. For each new connection, it accepts the client socket.
- **`IExecutioner` & `PollThreadExecutioner`**: The `TcpServer` delegates the handling of each client to an `IExecutioner`. The `PollThreadExecutioner` concrete implementation uses a **Thread Pool** pattern. It maintains a fixed number of worker threads that continuously poll a task queue.
- **Task Queue**: When a new client connects, the handler task is added to a thread-safe queue.
- **Worker Threads**: Available worker threads pick up tasks from the queue and execute them. This approach reuses threads, reducing the overhead of creating and destroying threads for every connection, and limits the maximum number of concurrent threads to prevent resource exhaustion.
