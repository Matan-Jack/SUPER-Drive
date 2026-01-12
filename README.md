# Drive Server

A full-stack Google Drive clone featuring a React frontend, a Node.js (Express) backend, and a C++ TCP file server.

![System Architecture](./image/system_arch.png)

---

## Overview

This project is a comprehensive file management system, similar to Google Drive. It features a modern and responsive user interface built with **React**, a robust backend API powered by **Node.js** and Express, and a high-performance C++ TCP server for handling the core file storage operations.

The backend is built with an MVC architecture, exposing a RESTful JSON API for all operations. The React client provides a rich user experience, allowing users to manage files, handle permissions, and customize their view.

---

<details>
<summary>Click to view Full Project File Structure</summary>

```bash
.
├── .dockerignore
├── .gitignore
├── api_examples.md
├── CMakeLists.txt
├── docker-compose.yml
├── Dockerfile.client-cpp
├── Dockerfile.client-python
├── Dockerfile.javascript
├── Dockerfile.program
├── Dockerfile.react
├── Dockerfile.tests
├── nginx.conf
├── README.md
│
├── clients/
│   ├── mainClient.cpp
│   └── mainClient.py
│
├── React/
│   ├── package.json
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   ├── logo192.png
│   │   ├── logo512.png
│   │   ├── manifest.json
│   │   └── robots.txt
│   └── src/
│       ├── App.css
│       ├── App.js
│       ├── App.test.js
│       ├── index.css
│       ├── index.js
│       ├── logo-dark.png
│       ├── logo-light.png
│       ├── logo-white.png
│       ├── reportWebVitals.js
│       ├── setupTests.js
│       ├── components/
│       │   ├── AuthCard.jsx
│       │   ├── FormField.jsx
│       │   ├── WelcomeView.jsx
│       │   ├── dashboard/
│       │   │   ├── context/
│       │   │   │   ├── DashboardContext.jsx
│       │   │   │   └── ThemeContext.jsx
│       │   │   ├── dashboard_style/
│       │   │   │   ├── Breadcrumbs.css
│       │   │   │   ├── DashboardLayout.css
│       │   │   │   ├── FileList.css
│       │   │   │   ├── LoadingIndicator.css
│       │   │   │   ├── NewButton.css
│       │   │   │   ├── ShareModal.css
│       │   │   │   ├── SideBar.css
│       │   │   │   └── ThemeToggle.css
│       │   │   ├── features/
│       │   │   ├── file/
│       │   │   └── hooks/
│       │   └── editor/
│       │       ├── FileViewerModal.css
│       │       ├── FileViewerModal.jsx
│       │       ├── FolderPickerModal.css
│       │       ├── FolderPickerModal.jsx
│       │       ├── NamePrompt.css
│       │       └── NamePrompt.jsx
│       ├── pages/
│       │   ├── DashboardView.jsx
│       │   ├── LoginPage.js
│       │   ├── MainPage.js
│       │   ├── NotFoundPage.js
│       │   └── RegisterPage.js
│       ├── services/
│       │   ├── auth.js
│       │   ├── fileService.js
│       │   └── userService.js
│       └── styles/
│           ├── auth.css
│           ├── MainPage.css
│           ├── NotFoundPage.css
│           └── theme.css
│
└── src/
    ├── cpp/
    │   ├── AddCommand.cpp
    │   ├── AddCommand.h
    │   ├── App.cpp
    │   ├── App.h
    │   ├── CLIInput.cpp
    │   ├── CLIInput.h
    │   ├── CLIOutput.cpp
    │   ├── CLIOutput.h
    │   ├── DeleteCommand.cpp
    │   ├── DeleteCommand.h
    │   ├── FileHandleCommand.h
    │   ├── GetCommand.cpp
    │   ├── GetCommand.h
    │   ├── ICommand.h
    │   ├── ICompressor.h
    │   ├── IExecutioner.h
    │   ├── IFileManeger.h
    │   ├── IInputDevice.h
    │   ├── IOutputDevice.h
    │   ├── LocalFileManeger.cpp
    │   ├── LocalFileManeger.h
    │   ├── main.cpp
    │   ├── PollThreadExecutioner.cpp
    │   ├── PollThreadExecutioner.h
    │   ├── RLECompressor.cpp
    │   ├── RLECompressor.h
    │   ├── SearchCommand.cpp
    │   ├── SearchCommand.h
    │   ├── SimpleExecutioner.cpp
    │   ├── SimpleExecutioner.h
    │   ├── SocketInput.cpp
    │   ├── SocketInput.h
    │   ├── SocketOutput.cpp
    │   ├── SocketOutput.h
    │   ├── TcpServer.cpp
    │   ├── TcpServer.h
    │   ├── Utilities.cpp
    │   └── Utilities.h
    │
    └── javascript/
        ├── server.js
        ├── package.json
        ├── controllers/
        │   ├── fileController.js
        │   ├── permissionsController.js
        │   ├── searchController.js
        │   ├── tokenController.js
        │   └── userController.js
        ├── middleware/
        │   └── authorization.js
        ├── models/
        │   ├── File.js
        │   ├── FileSystem.js
        │   └── User.js
        ├── routes/
        │   ├── authRoutes.js
        │   ├── fileRoutes.js
        │   ├── permissionsRoutes.js
        │   ├── searchRoutes.js
        │   ├── tokenRoutes.js
        │   └── userRoutes.js
        └── services/
            ├── communicationModule.js
            ├── fileServices.js
            ├── permissionsServices.js
            ├── userServices.js
            └── validationService.js
```

</details>

---

## 🚀 Getting Started

### Configuration

Before running the application, you need to set up the environment variables for the backend server.

1.  In the **root of the project** (the same directory as `docker-compose.yml`), create a file named `.env`.
2.  Add the following content to the file. **Replace `'your_super_secret_key'` with a long, random, and secure string.**

```env
# .env

JWT_SECRET='your_super_secret_key'
```

### How to Run

There are two primary ways to run the project.

#### Method 1: Docker Compose (Recommended)

This method builds and runs the entire application stack (React, Node.js, C++) in containers.

1.  **Build all services:** `docker-compose build`

![docker build](./image/dockerbuild.png)

2.  **Start all services:** `docker-compose up`

![docker start](./image/dockerup.png)

3.  **Access the application:** Open your browser and navigate to **http://localhost:8081**.
![route ](./image/route.png)

#### Method 2: Hybrid Approach (Faster for Frontend Development)

This method runs the backend services in Docker and the React frontend on your local machine.

1.  **Build and start the backend services:**
![docker build](./image/buildserver.png)
![docker](./image/success.png)
    ```bash
    docker-compose build web-server server
    docker-compose up -d web-server server
    ```
![docker start](./image/upserver.png)

2.  **Navigate to the React directory:** `cd React`

3.  **Install frontend dependencies:** `npm install`
![install](./image/npminstall.png)

4.  **Start the React development server:** `npm start`
**when asked "Would you like to run the app on another port instead?" press y**
[!react](./image/runreact.png)

5.  **Access the application:** The app will open at **http://localhost:3001**.

---

## 🖥️ Frontend Application

The user interface is a Single Page Application (SPA) built with React. It consists of several main views:

*   **Welcome Page**: The landing page for new or unauthenticated users, providing an overview of the application.
[!welcome](./image/welcome.png)
*   **Login page**: Standard forms for user authentication. existing users can sign in to access their drive.
[!login](./image/login.png)
*   **Register page**: Standard forms for user registration. User must fill all fields according the the format the page shows.
[!register](./image/register.png)
*   **Dashboard**: The main application interface shown after a successful login. This is where all user interaction happens. Its layout includes:
[!dashboard](./image/dashboard.png)
    *   **Top Bar**: Located at the top of the page, this bar contains the global **Search Bar** for finding files, a **Theme Toggle** to switch between light and dark modes, and the **User Profile Menu** which displays the current user's avatar and provides the **Logout** option.
    *   **Sidebar**: The primary navigation tool, allowing users to switch between different views: `My Drive`, `Shared with me`, `Recent`, `Favorites`, and `Trash`. From the sidebar, users can also navigate to view their own **Profile Details**.
    *   **File Display & Breadcrumbs**: The main area displays the files and folders for the selected view. Breadcrumbs above the list show the current path and allow for easy navigation up the folder hierarchy.
    *   **Modals**: Actions such as creating new files, sharing items, or renaming are handled through intuitive modal dialogs to keep the user experience smooth and centered.

---

## 🔐 Authentication Flow (JWT)

This application uses JSON Web Tokens (JWT) to secure its API and manage user sessions.

1.  **Login**: A user enters their credentials on the Login Page, which are sent to `POST /api/tokens`.
2.  **Token Issuance**: If the credentials are valid, the server generates and returns a JWT.
3.  **Client-Side Storage**: The React application stores this token in `localStorage`.
4.  **Authenticated Requests**: For all subsequent API requests, the client includes the JWT in the `Authorization: Bearer <token>` header.
5.  **Server-Side Verification**: A middleware on the server intercepts requests, validates the JWT, and identifies the user. If the token is invalid, a `401 Unauthorized` error is returned.
6.  **Session Persistence**: When the user revisits the app, the frontend first calls `GET /auth/check` with the stored token. This endpoint verifies the token and, if successful, logs the user in automatically.
7.  **Logout**: The logout process is handled on the client side. When a user clicks "Logout," the application removes the JWT from `localStorage` and redirects them to the login page, effectively ending the session.

---

## ✨ Features

*   **File & Folder Management**: Create, delete, rename, upload and move files and folders.
![newfile](./image/new.png)
![options](./image/options.png)
*   **File Viewer/Editor**: View and edit text-based files directly in the browser.
![edit](./image/edit.png)
![fileviewer](./image/file.png)
*   **Recent Files**: Quickly access files you've recently opened or modified.
![recent](./image/recent.png)
*   **Favorites**: Mark important files and folders for easy access.
![favorite](./image/favorite.png)
*   **Trash & Restore**: Deleted files are moved to the trash and can be restored.
![trash](./image/trash.png)
*   **Sharing**: Share files and folders with other users with specific `read` or `read/write` permissions, and revoke access by deleting permissions.
![share](./image/share.png)
![sharwdwithme](./image/sharedwithme.png)
*   **Dark Mode**: A sleek dark theme for comfortable viewing in low-light environments.
![dark](./image/dark.png)
*   **Search**: Full-text search for files and folders by name and content.
![search](./image/search.png)

---

## ⚠️ Important Notes & Design Choices

1.  **"Recent" Files Definition**: The "Recent" view is populated only when you **open or edit** a file, not upon creation.
2.  **Shared Folder Permissions**: It is **not possible** to add or delete files within a folder that has been shared with you, even with "write" access.
3.  **Deleting Shared Items**: If you delete a file or folder that was shared with you, it is only removed from **your view**. It does not affect the owner or other users.
4.  **Permissions on Restore**: When a file is restored from the trash, its previous sharing permissions are fully reinstated.
5.  **Large Image Uploads**: Attempting to register with a very large profile picture may result in an `Internal Server Error`.
6.  **Search in Trash**: When searching, the results will include files and directories in the trash as they are not deleted permenantly.

---

---

## API Documentation

The web server exposes a RESTful JSON API.

A key security feature is that **any attempt to access a protected API route directly from a browser without a valid session will result in an automatic redirection to the login page.** For programmatic access, all protected routes require a valid JWT to be passed in the request header as `Authorization: Bearer <token>`.

<details>
<summary>Click to expand API Details</summary>

### Authentication

#### `GET /auth/check`
- **Description:** Verifies the validity of the JWT sent in the `Authorization` header.
- **Success Response:** `200 OK` with `{ isAuthenticated: true, user: { ... } }`.
- **Failure Response:** `401 Unauthorized`.

#### `POST /api/tokens`
- **Description:** Login endpoint. Takes a username and password.
- **Body (JSON):** `{ "username": "...", "password": "..." }`
- **Success Response:** `200 OK` with a JSON object containing the `user` and the `token`.
- **Failure Response:** `400 Bad Request` or `404 Not Found`.

### Users

#### `POST /api/users`
- **Description:** Creates a new user (registration).
- **Body (JSON):** `{ "username": "...", "password": "...", "name": "...", "image": "..." }`.
- **Success Response:** `201 Created`.

#### `GET /api/users/username/:username`
- **Description:** Finds a user by their exact username and returns their ID and name. This is useful for sharing files.
- **Success Response:** `200 OK` with user data `{ "id": "...", "name": "..." }`.
- **Failure Response:** `404 Not Found`.

#### `GET /api/users/:id`
- **Description:** Returns public details for a given user ID.
- **Success Response:** `200 OK`.
- **Failure Response:** `404 Not Found`.

### Files & Folders

#### `GET /api/files`
- **Description:** Retrieves a list of files and folders based on the specified view.
- **Query Parameters:**
    - `view=home`: (Default) Top-level items in "My Drive".
    - `view=favorite`: All items marked as favorites.
    - `view=recent`: All recently opened/edited items.
    - `view=shared`: All items shared with the user.
    - `view=trash`: All items in the user's trash.
- **Success Response:** `200 OK` with a JSON array of items.

#### `POST /api/files`
- **Description:** Creates a new file or directory.
- **Body (JSON):** `{ "name": "...", "type": "file" | "dir", "parentId": "...", "content": "..." }`.
- **Success Response:** `201 Created`.

#### `GET /api/files/:id`
- **Description:** Returns details and content of a specific file or directory.
- **Success Response:** `200 OK`.

#### `PATCH /api/files/:id`
- **Description:** Updates a file/directory. Used for renaming, moving, favoriting, and trashing.
- **Body (JSON):**
    - To rename/move: `{ "name": "...", "parentId": "..." }`
    - To favorite/unfavorite: `{ "favorited": true | false }`
    - To trash/untrash: `{ "trashed": true | false }`
- **Success Response:** `200 OK`.

#### `DELETE /api/files/:id`
- **Description:** Permanently deletes a file/directory from the trash.
- **Success Response:** `204 No Content`.

### Permissions

#### `GET /api/files/:id/permissions`
- **Description:** Returns all permission entries for a file/directory.
- **Success Response:** `200 OK`.

#### `POST /api/files/:id/permissions`
- **Description:** Grants a user permission to a file/directory.
- **Body (JSON):** `{ "pId": "<grantee_user_id>", "permissions": ["read", "write"] }`
- **Success Response:** `201 Created`.

#### `PATCH /api/files/:id/permissions/:pId`
- **Description:** Updates a user's permissions.
- **Body (JSON):** `{ "permissions": ["read"] }`
- **Success Response:** `204 No Content`.

#### `DELETE /api/files/:id/permissions/:pId`
- **Description:** Revokes a user's permissions.
- **Success Response:** `204 No Content`.

### Search

#### `GET /api/search/:query`
- **Description:** Searches file/folder names and content.
- **Success Response:** `200 OK` (JSON array of matching items).

</details>

---

## Backend Architecture

<details>
<summary>Click to expand Architecture Details</summary>

The backend is composed of two main services: a Node.js web server and a C++ file server.

### Web Server (Node.js)

The Node.js server follows a standard Model-View-Controller (MVC) pattern.
- **`Routes`**: Define the API endpoints.
- **`Controllers`**: Handle request validation and response formatting.
- **`Services`**: Encapsulate business logic and manage TCP communication with the C++ File Server.
- **`Middleware`**: Handles authorization and authentication.


![Web Server UML](./image/js_server.png)


### File Server (C++)

The C++ server is responsible for low-level file operations. It is designed with a strong emphasis on modularity and SOLID principles, using a Thread Pool pattern for efficient concurrency. 

![File Server UML](./image/file_server.png)

</details>
