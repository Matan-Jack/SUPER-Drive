#include "SocketOutput.h"
#include <sys/socket.h>
#include <unistd.h>
#include <cstdint>
#include <netinet/in.h>
using namespace std; 

SocketOutput::SocketOutput(int sockfd)
    : sockfd(sockfd) {}

bool SocketOutput::send(const string& msg) {
    // we make a copy to msg so that we can ensure newline
    string data = msg;
    if (data.empty() || data.back() != '\n') {
        data.push_back('\n');
    }
    // return a pointer to the internal buffer of the msg
    const char* buf = data.c_str();
    // the number of bytes that already sent 
    size_t total = 0, len = data.size();
    // Send the size of the message before sending the actual message
    uint32_t msgSize = htonl(static_cast<uint32_t>(len));
    total = ::send(sockfd, &msgSize, sizeof(msgSize), 0);
    if (total != sizeof(msgSize)) {
        return false;
    }

    // reset total to 0 to start sending the actual message
    total = 0;
    // while we didnt sent all the data yet
    while (total < len) {
        // send to the socket from the next position (and we need to send to the func how many bytes we still didnt read)
        ssize_t n = ::send(sockfd, buf + total, len - total, 0);
        if (n <= 0) { // error occurred or connection closed
            return false;
        }
        // we make sure that all the msg is sent to the socket- even if send didnt move all of the msg in 1 time
        total += static_cast<size_t>(n);
    }
    return true;
}