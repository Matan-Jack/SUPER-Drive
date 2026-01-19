# C++ Storage Server Architecture

The C++ Storage Server is a standalone, high-performance TCP server engineered for the single purpose of physical file storage. Its architecture is built on modern C++ principles, emphasizing modularity, concurrency, and strict adherence to SOLID design principles through extensive use of abstractions.

## Architectural Diagram

The following diagram illustrates the internal components of the C++ server and their relationships.

![C++ File Server Architecture](../../image/file_server.png)

---

## Design & OOP Principles

The server's design is heavily influenced by several key object-oriented principles and design patterns to achieve a clean separation of concerns.

### 1. Abstraction and SOLID
The codebase makes extensive use of interfaces (abstract base classes with pure virtual functions) to decouple high-level policy from low-level implementation details. This is a direct application of the **Dependency Inversion Principle**.

- **`ICommand`**: An interface for all executable actions (e.g., add, get, delete). This allows the main application loop to treat all commands polymorphically.
- **`IExecutioner`**: An interface that abstracts the concurrency model. The server can switch between a thread pool (`PollThreadExecutioner`) and a thread-per-request model (`SimpleExecutioner`) without changing the core server logic (**Strategy Pattern**).
- **`IFileManeger`**: An interface abstracting all file system operations. The concrete implementation, `LocalFileManeger`, is a **Singleton** to ensure a single, thread-safe point of access to the disk.
- **`ICompressor`**: An interface for compression algorithms, allowing different strategies (like `RLECompressor`) to be used interchangeably.
- **`IInputDevice` / `IOutputDevice`**: Interfaces for abstracting I/O operations, enabling the server's business logic to be independent of the communication medium (e.g., `SocketInput` vs. `CLIInput`).

### 2. Command Pattern
The server uses the Command Pattern to encapsulate each client request as an object.
- `AddCommand`, `GetCommand`, `DeleteCommand`, and `SearchCommand` are concrete command classes that inherit from `ICommand`.
- The `App` class holds a map of string identifiers to `ICommand` pointers, decoupling the invoker (`App`) from the receiving objects (the concrete commands).

### 3. Singleton Pattern
The `LocalFileManeger` is implemented as a thread-safe Singleton. This is crucial because it centralizes control over file system access, preventing race conditions and ensuring that all operations are coordinated through a single object with its own internal mutex (`std::shared_mutex`).

---

## Request Handling Flow

The journey of a client request through the C++ server follows a clear, decoupled path:

1.  **Connection Acceptance**: The `main` function initializes and runs a `TcpServer`, which listens for incoming TCP connections on a specified port.
2.  **Dispatch to Executor**: Upon accepting a new client connection, `TcpServer` does not handle it directly. Instead, it wraps the handling logic in a function object (a lambda in `main.cpp`) and passes it to an `IExecutioner` instance (the `PollThreadExecutioner` thread pool).
3.  **Worker Thread Assignment**: The `PollThreadExecutioner` assigns the task to an available worker thread from its pool. This prevents the main listening loop from blocking and enables concurrent processing of multiple clients.
4.  **Application Initialization**: Inside the worker thread, the lambda function executes. It creates a dedicated `App` instance for the connected client. This `App` instance is configured with a set of `ICommand` objects and the appropriate `SocketInput` and `SocketOutput` devices tied to the client's socket descriptor.
5.  **Command Loop**: The `App::run()` method enters a loop, waiting to receive messages from the client via the `IInputDevice::receive()` method.
6.  **Command Execution**: When a command string is received, the `App` looks it up in its command map and invokes the `execute()` method on the corresponding `ICommand` object.
7.  **Business Logic**: The concrete command (e.g., `AddCommand`) performs its operation, utilizing other interfaces like `IFileManeger` to interact with the file system and `ICompressor` to process data.
8.  **Response**: The command sends a response back to the client using the `IOutputDevice::send()` method, which writes the result to the TCP socket.
9.  **Connection Teardown**: The loop continues until the client disconnects, at which point the `App` instance is destroyed, all command objects are deleted, and the socket is closed. The worker thread then becomes available to handle new clients.
