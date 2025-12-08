# Drive_Server
Google Drive server project for Full-Stack Course

This is the UML diagram of the project's architecture, reflecting the client-server interaction.

![UML Diagram](./images/umlScreenshot.png)

## Overview

This project is a multi-threaded, TCP-based server that provides a remote file storage service. It is designed to handle multiple clients concurrently, ensuring a responsive and seamless user experience.

The server offers a simple command-line interface to:
*   Securely store files on the server.
*   Retrieve files from the server.
*   Search for text across all stored files.
*   Delete files from the server.

The server's architecture is built for concurrent operations, with each connected client managed in a separate thread. This allows multiple users to interact with the server simultaneously without interruption. The project comes complete with both a C++ and a Python client, demonstrating its cross-platform compatibility. The entire environment is containerized using Docker and Docker Compose for easy setup and deployment.

## Project Structure
```
Drive_Server/
│
├── src/                    # C++ Server source code (Detailed view below)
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
│   ├── IExecutioner.h      # Interface for task execution (threading)
│   ├── SimpleExecutioner.cpp# Thread-per-client execution strategy
│   ├── SimpleExecutioner.h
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
│
├── docker-compose.yml      # Main Docker Compose file to orchestrate all services
├── Dockerfile.program      # Dockerfile for the C++ server
├── Dockerfile.client-cpp   # Dockerfile for the C++ client
├── Dockerfile.client-python# Dockerfile for the Python client
├── Dockerfile.tests        # Dockerfile for compiling & running the test suite
│
├── image/                  # UML diagrams and screenshots for README
├── CMakeLists.txt          # Main CMake build script
└── README.md               # This file
```


## How to Run

### Running with Docker

You can build and run just the server using Docker.

**1. Build the server image:**
```bash
docker build -f Dockerfile.program -t drive-server .
```
![Server Build Output](./images/build.png)

**2. Run the server container:**
```bash
docker run -p 8080:8080 -e DRIVE=/tmp/drive drive-server
```

### Running with Docker Compose (Full Project)

The entire project, including the server, clients, and tests, is managed with Docker Compose.

**1. Build all services:**
```bash
docker-compose build
```

**2. Run the server:**
This command starts the server in the background.
```bash
docker-compose up -d server
```

**3. Run a client interactively:**
To interact with the server, run one of the clients.

For the C++ client:
```bash
docker-compose run client-cpp
```
For the Python client:
```bash
docker-compose run client-python
```

### Compiling and Running Locally (Without Docker)

You can also compile and run the server directly on your local machine.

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

## Program Usage and Flow

Once the server is running, a client can connect and begin sending commands. The interaction follows a simple request-response model.

### Server Flow

Thats the flow of the server when handling a client connection and executing a command.

![Server Flow](./images/flow.png)

### Client Interaction


1.  **Connection:** The client establishes a TCP connection to the server's IP address and port.
2.  **Sending Commands:** The user can enter commands through the client's command line. The client sends the command string to the server.
3.  **Server Response:** The server processes the command and sends a response back to the client, which is then displayed to the user. The connection remains open for subsequent commands.

### Available Commands and Responses

The server supports the following commands (case-insensitive):

*   `POST <filename> <content>`
    *   **Description:** Creates a new file with the given name and stores the compressed content.
    *   **Success Response:** `201 Created`
    *   **Failure Response:** `400 Bad Request` (e.g., if the file already exists or content is missing).

*   `GET <filename>`
    *   **Description:** Retrieves the content of a specified file.
    *   **Success Response:** `200 Ok\n\n<file_content>`
    *   **Failure Response:** `404 Not Found`

*   `DELETE <filename>`
    *   **Description:** Deletes a specified file from the server.
    *   **Success Response:** `204 No Content`
    *   **Failure Response:** `404 Not Found`

*   `SEARCH <text>`
    *   **Description:** Searches for the given text in all filenames and their content.
    *   **Success Response:** `200 Ok\n\n<list_of_matching_filenames>`
    *   **Failure Response:** (No specific failure response, returns an empty list if no matches are found).

*   **Invalid Command:**
    *   **Response:** `400 Bad Request` is returned for any malformed or unrecognized command.
*   **Logical Errors:**
    *   **Response:** `404 Not Found` is returned for logically incorrect but syntactically valid commands (e.g., deleting a non-existent file).

### Concurrent Client Support

The server is multi-threaded and designed to handle multiple clients simultaneously. Each client connection is managed in its own thread, allowing all users to send commands and receive responses without waiting for other clients to finish their operations.

The image below demonstrates three separate clients connected to and interacting with the same server instance at the same time:
![Multiple Clients](./images/3-clients.png)

## Key Components

### Core Server
*   **`TcpServer`**: The main server class that listens for and accepts incoming TCP client connections.
*   **`App`**: The core application logic that parses client input and dispatches commands.

### Interfaces (SOLID Design)
*   **`ICommand`**: The interface for all commands, allowing new commands to be added easily (Open/Closed Principle).
*   **`IInputDevice` / `IOutputDevice`**: Abstract away the I/O mechanism, allowing the app to seamlessly use either sockets or the console.
*   **`IExecutioner`**: An interface for the threading model, which dictates how client connections are handled.
*   **`IFileManeger`**: An interface for all file system operations, abstracting away the underlying file storage.
*   **`ICompressor`**: An interface for compression, allowing different compression algorithms to be used.

### Concrete Implementations
*   **Commands**:
    *   `AddCommand` (`POST`): Adds a file to the drive.
    *   `GetCommand` (`GET`): Retrieves a file from the drive.
    *   `DeleteCommand` (`DELETE`): Deletes a file from the drive.
    *   `SearchCommand` (`SEARCH`): Searches for text in filenames and content.
*   **Execution & I/O**:
    *   `SimpleExecutioner`: A thread-per-client executioner.
    *   `SocketInput` / `SocketOutput`: Handle I/O over TCP sockets.
*   **File Management & Compression**:
    *   `LocalFileManeger`: A singleton that manages files on the local disk.
    *   `RLECompressor`: Implements a simple Run-Length Encoding compression algorithm.

## Design and Architecture

The Drive Server project is built with a strong emphasis on modularity, extensibility, and maintainability, adhering closely to **SOLID principles** through an interface-driven design.

### Key Architectural Concepts:

*   **Interface Segregation Principle (ISP) & Dependency Inversion Principle (DIP):**
    *   The core functionality is abstracted behind interfaces suchs as `ICommand`, `IInputDevice`, `IOutputDevice`, `ICompressor`, `IFileManeger`, and `IExecutioner`. This ensures that high-level modules (like the `App` class and `TcpServer`) depend on abstractions, not concrete implementations.
    *   This design allows for easy swapping of components (e.g., changing compression algorithms, switching between console and socket I/O, or replacing the threading model) without altering the core application logic.

*   **Open/Closed Principle (OCP):**
    *   The system is designed to be **open for extension but closed for modification**. New commands can be added, and existing functionality can be enhanced (e.g., output formats) without requiring changes to existing, tested code. This is primarily achieved through the `ICommand` interface and the command dispatch mechanism.

*   **Single Responsibility Principle (SRP):
    *   Each class or module has a single, well-defined responsibility. For example, `IInputDevice` is solely responsible for receiving input, `ICompressor` for compression, and each `XCommand` class for executing its specific operation.

### Multi-threading Model:

The server is designed to handle multiple client connections concurrently to provide a responsive experience:

*   **`TcpServer`:** Listens for incoming client connections. For each new connection, it accepts the client socket.
*   **`IExecutioner` & `SimpleExecutioner`:** The `TcpServer` delegates the handling of each client to an `IExecutioner`. The `SimpleExecutioner` concrete implementation creates a *new thread* for every client connection. This allows each client to be processed independently.
*   **Client Handlers:** Each client thread receives input, processes commands, and sends output back to its respective client without blocking other client operations.
*   **Thread Management:** The `SimpleExecutioner` includes a "janitor" thread that efficiently cleans up (joins) completed client threads, preventing resource leaks and managing the lifecycle of dynamically created threads.


## Answers to Project Questions

1.  **Command name changes and case-insensitivity did not require modifying core logic:**
    *   The core application code was already designed to be closed for modification in this regard. This was possible because of **loose coupling** and **polymorphism**. Command names are not hardcoded in the application logic (`App` class). Instead, they are treated as string keys in a map defined in `main.cpp`. This map links the names to command objects through the abstract `ICommand` interface. Therefore, changing a command name was a minor change in the map configuration, not a change to the application's core, closed code.

2.  **Adding the `DELETE` command did not require modifying core logic:**
    *   Similar to the first point, the core code was closed to modification. The **Open/Closed Principle** was followed through the `ICommand` interface. To add the `DELETE` functionality, we simply created a new `DeleteCommand` class that inherited from `ICommand` and implemented its logic. This new command was then added to the command map in `main.cpp`. The `App` class, which handles command dispatch, required no changes at all, demonstrating it was open for extension.

3.  **Changes in command output format required minor changes but not to core logic:**
    *   The core application logic (`App` class) did not need to be changed. However, the way output was formatted (e.g., adding `200 Ok\n\n`) is the responsibility of each command object. Therefore, changes to output formats were made directly in the `execute` method of each specific command (e.g., `GetCommand`, `SearchCommand`). This design follows the **Single Responsibility Principle**, where each command is responsible for its own output, and keeps the core `App` class closed to these types of changes.

4.  **Switching from console to socket I/O *did* require changes because the original design was not closed for modification.**
    *   Initially, the application logic was tightly coupled to console I/O (`std::cin` and `std::cout`), violating the Open/Closed Principle. To fix this, we refactored the code by introducing the `IInputDevice` and `IOutputDevice` interfaces. By making the `App` class depend on these abstractions (**Dependency Inversion Principle**), we decoupled it from any specific I/O mechanism. Now, switching between `CLIInput`/`CLIOutput` and `SocketInput`/`SocketOutput` is done in `main.cpp` without any changes to the `App` class, which is now properly closed for modification in this regard.

5.  **Multi-threading implementation is decoupled from core logic:**
    *   The implementation is designed to be independent of the specific multi-threading mechanism. This is achieved through the **`IExecutioner` interface** and the **Dependency Inversion Principle**. The `TcpServer` depends on the `IExecutioner` abstraction, not a concrete implementation like `SimpleExecutioner` (which creates a new thread for each client). This means that if the threading model needs to change in the future (e.g., to a thread pool), a new `IExecutioner` implementation can be provided without modifying the `TcpServer` or the `App` classes. This design ensures the code is closed for modification but open for extension regarding multi-threading strategies.