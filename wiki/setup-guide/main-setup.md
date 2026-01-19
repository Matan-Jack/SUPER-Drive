# Main Setup Guide

This guide provides step-by-step instructions for setting up and running the B2B File Storage System. There are three primary methods: a full Docker deployment, a hybrid approach for frontend development, and a mobile setup for React Native.

---

## 1. Prerequisites

Before you begin, ensure you have the following installed on your system:

*   **Docker & Docker Compose:** For running the backend services and optionally the web client.
*   **Node.js & npm:** For running the React web client locally (Hybrid method) and the React Native mobile client.
*   **Git:** For cloning the repository.

---

## 2. Environment Configuration

The backend server requires a secret key for signing authentication tokens.

1.  In the root directory of the project, locate the `example.env` file.
2.  Create a copy of this file and name it `.env`.
3.  Open the `.env` file and replace `your_jwt_secret_key_here` with a long, random, and secure string.

```env
# .env

# Secret key for JSON Web Token (JWT) authentication
# This should be a strong, randomly generated string.
JWT_SECRET='your_super_secret_and_long_string_here'
```

**Note:** When using Docker Compose, the `MDB_CONN` variable is handled automatically by the Docker network, so you only need to set the `JWT_SECRET`.

---

## Method 1: Full Docker Deployment (Recommended for Beginners)

This method builds and runs the entire application stack other than React Native which we will dive into later (C++ Server, Node.js Server, MongoDB, and React Client) in containers. It's the simplest way to get the system running.

1.  **Build all services:**
    ```bash
    docker-compose build
    ```
    *This command may take several minutes, especially on the first run. Docker needs to download the base images for Node.js, C++, and Nginx, and initialize the MongoDB data volume.*
    ![Terminal output of the docker-compose build command](../../image/terminal-docker-build-all.png)

2.  **Start all services:**
    ```bash
    docker-compose up
    ```
    *You will see logs from all the running services in your terminal.*
    ![Terminal output of the docker-compose up command](../../image/terminal-docker-up-all.png)

3.  **Access the application:**
    Open your web browser and navigate to: **http://localhost:8081**
    ![Screenshot of the web application running in a browser](../../image/ui-web-welcome-page.png)

---

## Method 2: Hybrid Deployment (Recommended for Web Developers)

This method runs the backend services (C++, Node.js, MongoDB) in Docker, but leaves the React web client to be run locally on your machine. This allows for faster frontend development with features like hot-reloading.

1.  **Build and start the backend services:**
    ```bash
    docker-compose build web-server server
    docker-compose up -d web-server server
    ```
    *The `-d` flag runs the containers in detached mode. After running this, it's important to wait a moment for the backend to be ready. You can check the logs with `docker-compose logs -f web-server` and wait for a message indicating a successful connection to the MongoDB service before proceeding.*
    
    ![Terminal output for starting backend services with docker-compose](../../image/terminal-docker-up-backend.png)

3.  **Navigate to the React directory:**
    ```bash
    cd React
    ```

4.  **Install frontend dependencies:**
    ```bash
    npm install
    ```
5.  **Start the React development server:**
    ```bash
    npm start
    ```
    *The application will automatically open in your browser. Since the backend is using port 3000, the development server will likely ask if you want to run the app on another port. Type `y` and press Enter to use the next available port (usually 3001).*
    ![Terminal output for npm start showing the local address](../../image/terminal-npm-start-react.png)

6.  **Access the application:**
    The app will be available at **http://localhost:3001**.

---

## Method 3: Mobile Client Setup (React Native)

The mobile client runs directly on your machine (or a connected device) and connects to the backend services running in Docker.

1.  **Ensure Backend is Running:**
    Follow the steps in either **Method 1** or **Method 2** to get the backend services running. The `web-server` must be accessible from your local network.

2.  **Find Your Local IP Address:**
    The mobile app needs to know your computer's local network IP address to connect to the server. On Windows, you can find this by running `ipconfig` in the command prompt. Look for the "IPv4 Address" under the **wireless LAN adapter WiFi** title.

    ```bash
    ipconfig
    ```

3.  **Configure the API Endpoint:**
    Open the file `ReactNative/config/api.js` and replace the placeholder `YOUR_IP_HERE` with the IP address you found in the previous step.

    **Before:**
    ```javascript
    export const API_BASE = 'http://YOUR_IP_HERE:3000';
    ```

    **After (Example):**
    ```javascript
    export const API_BASE = 'http://192.168.1.100:3000';
    ```

4.  **Navigate to the React Native directory:**
    ```bash
    cd ReactNative
    ```

5.  **Install dependencies and start the app:**
    ```bash
    npm install
    npx expo start
    ```
    *This will open the Metro Bundler in your browser. You can then scan the QR code with the Expo Go app on your mobile device to run the application.*
    ![Screenshot of the Expo Metro Bundler running in the terminal with the QR code](../../image/terminal-expo-start.png)

    Then you can export the app to your favorite device. press 'a' to export it to your android emulator or 'w' to export it to ypur web browser. You can also scan the barcode and use expo applications to see it on your mobile device. You can export it in any way you like.

    You will see the Welcome screen of the up after it will finish to build the app on your device.

    ![Screenshot of the mobile application running in mobile](../../image/ui-mobile-welcome-page.png)
