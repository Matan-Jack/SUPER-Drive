#include <string>
#include <iostream>    
#include <cstdlib>     
#include <sys/socket.h>
#include <arpa/inet.h>  
#include <unistd.h>     
using namespace std;
bool recvAll(int sockfd, void* buf, size_t len) {
    char* p = static_cast<char*>(buf);
    size_t received = 0;
    while (received < len) {
        ssize_t n = ::recv(sockfd, p + received, len - received, 0);
        if (n <= 0) {
            return false; // Connection closed or error
        }
        received += static_cast<size_t>(n);
    }
    return true;
}

int main(int argc, char* argv[]) {
    // Client expects: program <server_ip> <port>
    if (argc != 3) {
        return 1;
    }
    string serverIp = argv[1];
    int port = atoi(argv[2]);
    if (port <= 0) {
        return 1;
    }
    // Create TCP socket
    int sockfd = ::socket(AF_INET, SOCK_STREAM, 0);
    if (sockfd < 0) {
        return 1;
    }
    // Prepare server address
    sockaddr_in serverAddr{};
    serverAddr.sin_family = AF_INET;
    serverAddr.sin_port   = htons(static_cast<uint16_t>(port));
    // Convert IP string to binary form
    if (::inet_pton(AF_INET, serverIp.c_str(), &serverAddr.sin_addr) <= 0) {
        ::close(sockfd);
        return 1;
    }
    // Connect to the server
    if (::connect(
            sockfd,
            reinterpret_cast<sockaddr*>(&serverAddr),
            sizeof(serverAddr)) < 0) {
        ::close(sockfd);
        cerr << "connect" << endl;
        return 1;
    }
    string line;
    while (true) {
        // Read one line from console (without the trailing '\n')
        if (!std::getline(cin, line)) {
            // EOF or error on stdin - stop client
            break;
        }
        // Append '\n' because the server expects each command
        // to end with a newline character.
        line.push_back('\n');
        // Send the entire line to the server (handle partial sends)
        const char* sendBuf = line.c_str();
        size_t toSend = line.size();
        size_t sentTotal = 0;
        while (sentTotal < toSend) {
            ssize_t n = ::send(sockfd,
                               sendBuf + sentTotal,
                               toSend - sentTotal,
                               0);
            if (n <= 0) {
                // Connection error or closed
                ::close(sockfd);
                return 0;
            }
            sentTotal += static_cast<size_t>(n);
        }
        
        // Receive the response from the server.
        // First, read the 4-byte message length.
        uint32_t msgLen;
        if (!recvAll(sockfd, &msgLen, sizeof(msgLen))) {
            // Connection closed or error
            ::close(sockfd);
            return 0;
        }
        msgLen = ntohl(msgLen); // Convert from network to host byte order

        // Now, read the message itself.
        if (msgLen > 0) {
            std::string msg(msgLen, '\0');
            if (!recvAll(sockfd, &msg[0], msgLen)) {
                // Connection closed or error
                ::close(sockfd);
                return 0;
            }
            // Print the received message
            cout.write(msg.c_str(), msgLen);
            cout.flush();
        }
    }
    ::close(sockfd);
    return 0;
}
