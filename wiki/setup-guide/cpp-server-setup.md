# C++ File Server: Manual Setup Guide

This guide explains how to compile and run the C++ file server component manually, either using Docker or by compiling it locally on your machine. This server is responsible for the low-level storage and retrieval of file content.

---

## Method 1: Manual Docker Setup

This method uses Docker to build and run the C++ server in a container, separate from Docker Compose.

### Step 1: Build the Docker Image

Build the image using the `Dockerfile.program`. We will tag it as `drive-cpp-server`.

```bash
docker build -t drive-cpp-server -f Dockerfile.program .
```
![Terminal output of the docker build command for the C++ server](../../image/terminal-docker-build-cpp.png)

### Step 2: Run the Docker Container

Run the image you just built. This command does two important things:
*   `-p 8080:8080`: Maps port 8080 on your host machine to port 8080 in the container.
*   `-v ./drive_data:/app/data`: Mounts the local `./drive_data` directory into the container at `/app/data`. This ensures that all files created by the server are persisted on your host machine.

```bash
docker run -p 8080:8080 -v ./drive_data:/app/data --name drive-server-manual drive-cpp-server
```
*The server is now running and listening on port 8080.*
![Terminal output of the docker run command for the C++ server](../../image/terminal-docker-run-cpp.png)

---

## Method 2: Local Compilation (Without Docker)

This method allows you to compile and run the server directly on your machine.

### Step 1: Prerequisites

Ensure you have a C++ compiler installed that supports C++17. The `g++` compiler is recommended.

### Step 2: Compile the Executable

Navigate to the project's root directory and run the following command. This will compile all the necessary source files and create an executable named `DriveServer`.

```bash
g++ -std=c++17 -Isrc/cpp -pthread -o DriveServer src/cpp/*.cpp
```
![Terminal output of the g++ compilation command](../../image/terminal-gpp-compile.png)

### Step 3: Run the Server

Before running, you must set the `DRIVE` environment variable to tell the server where to store its files.

**On Linux/macOS:**
```bash
export DRIVE=$(pwd)/drive_data
mkdir -p $DRIVE
./DriveServer 8080
```

**On Windows (Command Prompt):**
```powershell
set DRIVE=%cd%\drive_data
mkdir %DRIVE%
.\DriveServer.exe 8080
```
*The server is now running, listening on port 8080, and will store all its data in the `drive_data` directory.*
![Terminal output of running the compiled C++ server locally](../../image/terminal-run-cpp-local.png)

---

## Testing with Example Queries

You can test the running server by sending it raw TCP commands using a tool like `netcat` or `telnet`.

Connect to the server:
```bash
# Using netcat
nc localhost 8080

# Or using telnet
telnet localhost 8080
```

Once connected, you can type the following commands and press Enter.

### Example 1: Add a File

The command is `ADD <filename> <content>`. The content is everything after the filename.

```
ADD my_first_file.txt This is the content of the file.
```
The server will respond with `200 OK`.

### Example 2: Get a File

The command is `GET <filename>`.

```
GET my_first_file.txt
```
The server will respond with `200 OK` followed by the file's content on a new line.

### Example 3: Delete a File

The command is `DELETE <filename>`.

```
DELETE my_first_file.txt
```
The server will respond with `200 OK`.

### Example 4: Get a Non-Existent File

If you try to get a file that has been deleted or never existed:
```
GET my_first_file.txt
```
The server will respond with `404 Not Found`.

**Note:** The server's responses are technically length-prefixed binary messages. While simple tools like `netcat` will show the readable text (e.g., "200 OK"), you might also see some non-printable characters, which is expected.
