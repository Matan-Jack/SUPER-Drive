#include "SocketInput.h"
#include <sys/socket.h>
#include <unistd.h>
#include <arpa/inet.h> // For ntohl
#include <vector>

using namespace std;

SocketInput::SocketInput(int sockfd)
    : sockfd(sockfd) {}

bool SocketInput::receive(string& msg) {
    msg.clear();

    // 1. Read 4-byte length prefix
    uint32_t net_len;
    char* len_buf = reinterpret_cast<char*>(&net_len);
    size_t bytes_read = 0;
    while (bytes_read < sizeof(net_len)) {
        ssize_t result = ::recv(sockfd, len_buf + bytes_read, sizeof(net_len) - bytes_read, 0);
        if (result <= 0) { // Error or connection closed
            return false;
        }
        bytes_read += result;
    }

    // 2. Convert length from network byte order to host byte order
    uint32_t payload_len = ntohl(net_len);

    if (payload_len == 0) {
        return true;
    }

    // 3. Read payload of payload_len bytes
    // Use a vector as a buffer for safer memory management.
    vector<char> payload_buf(payload_len);
    bytes_read = 0;
    while (bytes_read < payload_len) {
        ssize_t result = ::recv(sockfd, payload_buf.data() + bytes_read, payload_len - bytes_read, 0);
        if (result <= 0) { // Error or connection closed
            return false;
        }
        bytes_read += result;
    }

    msg.assign(payload_buf.data(), payload_len);

    return true;
}
