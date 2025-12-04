#include "SocketOutput.h"
#include <sys/socket.h>
#include <unistd.h>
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
    size_t total = 0;
    // the number of byte we should send
    size_t len = data.size();
    // while we didnt sent all the data yet
    while (total < len) {
        // send to the socket from the next position (and we need to send to the func how many bytes we still didnt read)
        ssize_t n = ::send(sockfd, buf + total, len - total, 0);
        // send should return how many byte it read- if < 0 - error if == 0 - the connection is closed
        if (n <= 0) {
            return false;
        }
        // we make sure that all the msg is sent to the socket- even if send didnt move all of the msg in 1 time
        total += static_cast<size_t>(n);
    }
    return true;
}