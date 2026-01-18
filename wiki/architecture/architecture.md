# System Architecture

This document outlines the architecture of the B2B File Storage System, a multi-component application designed for robust and scalable file management. The system follows a microservices-oriented approach, separating concerns between client-side interfaces, business logic, and low-level file storage.

## Architectural Diagram

The following diagram provides a high-level overview of the system's components and their interactions:

![System Architecture](../../image/system_arch.png)

---

## Core Components

The system is composed of four primary components:
1.  **Frontend Clients**: Web and mobile applications that provide the user interface.
2.  **Metadata Server (Node.js)**: A backend service that handles business logic, user management, and file metadata.
3.  **Storage Server (C++)**: A high-performance TCP server responsible for the physical storage and retrieval of file content.
4.  **Database (MongoDB)**: A NoSQL database used for persisting all metadata.

---

### 1. Frontend Clients (React & React Native)

The system provides two distinct client applications to serve users on different platforms, both sharing a common design philosophy and feature set.

#### A. Web Application (React)
- **Framework**: Built with **React**, this Single Page Application (SPA) serves as the primary desktop interface.
- **Routing**: It uses **react-router-dom** to manage navigation between pages like Login, Register, and the main Dashboard.
- **State Management**: Component state and context are used for managing UI state, such as the theme (light/dark mode).
- **Structure**: The application is organized into `pages` for top-level views, `components` for reusable UI elements, and `services` for API communication.

#### B. Mobile Application (React Native)
- **Framework**: A cross-platform mobile app built with **React Native** and **Expo**, providing a native experience on iOS and Android.
- **Routing**: It utilizes **Expo Router**, a file-based routing system, to define navigation paths and screen layouts.
- **Structure**: The app is structured with a focus on native components, using a `(tabs)` layout for the main dashboard and stack navigation for authentication and other screens. It also separates concerns into `components`, `context`, and `services`.

Both clients communicate with the Metadata Server via a RESTful API to perform all actions.

---

### 2. Metadata Server (Node.js)

This server acts as the central hub for all business logic. It does not handle raw file storage but manages all information *about* the files, users, and permissions.

- **Framework**: Built on **Node.js** with the **Express.js** web framework.
- **Architecture**: It follows a Model-View-Controller (MVC)-like pattern:
    - **Routes**: Define the RESTful API endpoints (e.g., `/api/users`, `/api/files`).
    - **Controllers**: Handle incoming requests, validate input, and format responses.
    - **Services**: Contain the core business logic, orchestrating data access and communication with the C++ Storage Server.
- **Authentication**: Implements JSON Web Token (JWT) for securing API endpoints.
- **Database Interaction**: Uses **Mongoose** as an Object Data Modeling (ODM) library to interact with the MongoDB database, defining schemas for `Users` and `Files`.

---

### 3. Storage Server (C++)

This is a specialized, high-performance TCP server dedicated exclusively to handling the physical storage of files. By offloading this responsibility, the system ensures that large file transfers do not block the main business logic server.

- **Core Functionality**: Listens for TCP connections and processes simple, command-based instructions (e.g., `POST`, `GET`, `DELETE`) to read, write, and delete file chunks.
- **Concurrency**: It uses a **thread pool** (`PollThreadExecutioner`) to handle multiple client connections concurrently and efficiently.
- **Modularity**: The server is designed with a command pattern, where each operation (`AddCommand`, `GetCommand`, etc.) is encapsulated in its own class.
- **Communication**: It communicates directly with the Node.js Metadata Server, which acts as its sole client. It does not interact with the end-user's client applications.

---

### 4. Database (MongoDB)

The system uses a MongoDB instance as its persistent data store for all metadata. The choice of a NoSQL database provides flexibility for evolving schemas.

- **Data Models**: Mongoose schemas define the structure for:
    - **Users**: Stores user credentials, profile information, and references to their files.
    - **Files**: Stores file/folder metadata, including name, type, owner, parent-child relationships (`parentId`), and permissions.
- **Role**: The database is the single source of truth for user accounts, folder structures, file permissions, and other critical metadata. It does not store file content itself, which is handled by the C++ Storage Server.
