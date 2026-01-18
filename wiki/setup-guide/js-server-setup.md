# Node.js Web Server: Manual Setup Guide

This guide explains how to set up and run the Node.js web server manually. This server is the brain of the application, responsible for the API, user authentication, and managing file metadata.

**Crucially, this server depends on having a running MongoDB instance and a running C++ File Server instance.**

---

## 1. Prerequisites & Configuration

### Prerequisites
*   A running **MongoDB instance**.
*   A running **C++ File Server** instance (see `cpp-server-setup.md`).
*   **Node.js and npm** (for local setup).

### Configuration (`.env` file)
The server requires a `.env` file for configuration.

1.  Navigate to the `src/javascript/` directory.
2.  Create a file named `.env`.
3.  Add the following content. You **must** provide values for `JWT_SECRET` and `MDB_CONN`.

```env
# .env in src/javascript/

# Secret key for JSON Web Token (JWT) authentication
JWT_SECRET='your_super_secret_and_long_string_here'

# MongoDB connection string
# For local setup, this should point to your running MongoDB instance.
MDB_CONN='mongodb://127.0.0.1:27017/drive'
```

---

## Method 1: Manual Docker Setup

This method runs the Node.js server in a Docker container. It assumes its dependencies (MongoDB and C++ server) are also running in Docker and are all connected to the same user-defined Docker network.

### Step 1: Create a Docker Network

A shared network is essential as it allows the containers to discover and communicate with each other using their container names as hostnames.
```bash
docker network create drive-net
```

### Step 2: Run Dependencies on the Network

Start the C++ server and MongoDB containers, attaching them to `drive-net`.

```bash
# Start MongoDB Container
docker run --name mongo-manual --network drive-net -d mongo

# Start C++ Server Container (from cpp-server-setup.md)
docker run --name cpp-server-manual --network drive-net -d drive-cpp-server
```
![Terminal output showing docker network create and docker run commands](../../image/terminal-docker-run-deps-js.png)

### Step 3: Build the Node.js Server Image

Build the image using `Dockerfile.javascript`.
```bash
docker build -t drive-js-server -f Dockerfile.javascript .
```

### Step 4: Run the Node.js Server Container

Run the server container, connecting it to the network and providing the correct environment variables and arguments. Note how the arguments `cpp-server-manual` and `mongo-manual` match the names of the dependency containers.

```bash
docker run -p 3000:3000 \
  --network drive-net \
  -v ./src/javascript/.env:/app/.env \
  --name js-server-manual \
  drive-js-server node server.js 3000 8080 cpp-server-manual
```
*Note: The `-v` command mounts your local `.env` file directly into the container. The `MDB_CONN` in this file should point to the mongo container: `mongodb://mongo-manual:27017/drive`.*

![Terminal output of the docker run command for the JS server](../../image/terminal-docker-run-js.png)

---

## Method 2: Local Setup (Without Docker)

This method runs the Node.js server directly on your machine.

### Step 1: Prerequisites Check

Ensure you have:
*   A MongoDB instance running and accessible (e.g., at `localhost:27017`).
*   The C++ File Server running and accessible (e.g., at `localhost:8080`).

### Step 2: Install Dependencies

Navigate to the `src/javascript` directory and run `npm install`.

```bash
cd src/javascript
npm install
```
![Terminal output of npm install for the JS server](../../image/terminal-npm-install-js.png)

### Step 3: Run the Server

From the `src/javascript` directory, run the `server.js` file with the required arguments: `<Web Port> <File Server Port> <File Server Host>`.

```bash
node server.js 3000 8080 127.0.0.1
```
*The server is now running and listening on port 3000. It will connect to the C++ server at `127.0.0.1:8080` and the MongoDB instance specified in your `.env` file.*
![Terminal output of running the Node.js server locally](../../image/terminal-run-js-local.png)

---

## Testing the Server

You can test the API with `curl`. Here is an example to register a new user.

```bash
curl -i -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{"username": "testuser", "password": "password123", "name": "Test User"}'
```

If successful, the server will respond with `201 Created` and the new user's data in the body.
