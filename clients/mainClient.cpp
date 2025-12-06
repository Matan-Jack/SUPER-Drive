#include <string>
#include <cstdlib>       
#include <sys/socket.h>  
#include <arpa/inet.h>  
#include <unistd.h>     
#include "../src/SocketInput.h"
#include "../src/SocketOutput.h"
#include "../src/CLIInput.h"
#include "../src/CLIOutput.h"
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
    serverAddr.sin_port = htons(static_cast<uint16_t>(port));
    // Convert IP string to binary form
    if (::inet_pton(AF_INET, serverIp.c_str(), &serverAddr.sin_addr) <= 0) {
        ::close(sockfd);
        return 1;
    }
    // Connect to the server
    if (::connect(sockfd,
                  reinterpret_cast<sockaddr*>(&serverAddr),
                  sizeof(serverAddr)) < 0) {
        ::close(sockfd);
        return 1;
    }
    // Wrap the socket and console with input/output devices
    SocketInput socketIn(sockfd);
    SocketOutput socketOut(sockfd);
    CLIInput cliIn;
    CLIOutput cliOut;
    string line;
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
