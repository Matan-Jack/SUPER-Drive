# Node.js Web Server: Manual Setup Guide

This guide explains how to set up and run the Node.js web server manually on your local machine. This server is the brain of the application, responsible for the API, user authentication, and managing file metadata.

---

## 1. Prerequisites

Before you start, you **must** have the other backend services already running:
*   A running **MongoDB instance**.
*   A running **C++ File Server** instance (see `cpp-server-setup.md` for instructions).
*   You also need **Node.js and npm** installed on your system.

---

## 2. Configuration (`.env` file)

The server requires a `.env` file to store secrets and the database connection string.

1.  Navigate to the `src/javascript/` directory.
2.  Create a file named `.env`.
3.  Add the following content. You **must** provide your own values for `JWT_SECRET` and ensure `MDB_CONN` points to your running MongoDB instance.

```env
# .env file located in src/javascript/

# Secret key for JSON Web Token (JWT) authentication
JWT_SECRET='your_super_secret_and_long_string_here'

# MongoDB connection string
MDB_CONN='mongodb://127.0.0.1:27017/drive'
```

---

## 3. Installation & Running

### Step 1: Install Dependencies
Navigate to the `src/javascript` directory and run `npm install` to download the required libraries.

```bash
cd src/javascript
npm install
```

### Step 2: Run the Server
From the `src/javascript` directory, run the `server.js` file with the required arguments: `<Web Port> <File Server Port> <File Server Host>`.

```bash
node server.js 3000 8080 127.0.0.1
```
The server will now be running and listening on port 3000.

---

## 4. Expected Startup Output

When the server starts successfully, you should see the following logs in your terminal, indicating that the `.env` file was loaded and the database connection was successful:

![Terminal output showing the successful startup logs for the Node.js server.](../../image/terminal-run-js-local.png)

---

## 5. Testing the Server

You can test that the API is working by sending it a `curl` request. This example tries to register a new user.

```bash
curl -i -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{"username": "testuser", "password": "password123", "name": "Test User"}'
```

A successful response will be `201 Created` with the new user's data in the body.

```