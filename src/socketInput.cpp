#include "SocketInput.h"
#include <sys/socket.h>
#include <unistd.h>
using namespace std; 

SocketInput::SocketInput(int sockfd)
    : sockfd(sockfd) {}

bool SocketInput::receive(string& line) {
    // clean the buffer before writing 
    line.clear();
    char ch;
    // continue to read -until you read \n - the user end his request from client
    while (true) {
        // recv is reading 1 byte from the socket to ch
        ssize_t n = ::recv(sockfd, &ch, 1, 0);
        if (n <= 0) {
            // n == 0: connection closed
            // n < 0 : error
            return false;
        }
        if (ch == '\n') {
            // We stop at newline; '\n' is not added to the string.
            break;
        }
        // add the new byte you read to the buffer
        line.push_back(ch);
    }
    // the connection with the socket isn't closed yet, and there wasn't any problems
    return true;
}