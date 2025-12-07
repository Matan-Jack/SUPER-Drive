
    // Read one full line from user (until '\n') Send it to the server (with '\n' appended by SocketOutput)
    // Read one line of response from server and Print the response to console
    while (true) {
        // Read command from user (CLI)
        if (!cliIn.receive(line)) {
            // EOF or error on stdin - exit
            break;
        }
        // Send the command to the server
        if (!socketOut.send(line)) {
            // Connection error - exit
            break;
        }
        // Read ONE line of response from the server
        string response;
        if (!socketIn.receive(response)) {
            // Server closed connection or error
            break;
        }
        // Print the response line to CLI
        cliOut.send(response);
    }
    ::close(sockfd);
    return 0;
}
#include <string>
#include <iostream>    
#include <cstdlib>     
#include <sys/socket.h>
#include <arpa/inet.h>  
#include <unistd.h>     
using namespace std;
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
        // We don't know in advance how many bytes there are,
        // so we read in a loop into a buffer and print everything.
        // The protocol guarantees that each response from the server
        bool gotAny = false;
        while (true) {
            char recvBuf[4096];
            ssize_t n = ::recv(sockfd, recvBuf, sizeof(recvBuf), 0);
            if (n < 0) {
                // Error on socket
                ::close(sockfd);
                return 0;
            }
            if (n == 0) {
                // Server closed the connection
                ::close(sockfd);
                return 0;
            }
            gotAny = true;
            // Print exactly what we received, without adding anything
            cout.write(recvBuf, n);
            cout.flush();
            // We assume that when recv() returns fewer bytes than the buffer size,
            // the server has finished sending the current response and is now idle.
            if (n < static_cast<ssize_t>(sizeof(recvBuf))) {
                break;
            }
        }
        // If somehow we didn't receive anything, we also stop.
        if (!gotAny) {
            ::close(sockfd);
            return 0;
        }
    }
    ::close(sockfd);
    return 0;
}
