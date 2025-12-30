#ifndef SOCKETINPUT_H
#define SOCKETINPUT_H
#include "IInputDevice.h"
#include <string>
using namespace std;  
/*
 * SocketInput reads a length-prefixed message from a TCP socket.
 * It reads a 4-byte (uint32_t) big-endian length, followed by that many bytes
 * of payload.
 */
class SocketInput : public IInputDevice {
public:
    /* 
     * 'explicit' prevents unintended implicit conversion from int to SocketInput.
     * Since an fd is just an int, this avoids accidentally creating a SocketInput
     * with an invalid or unexpected file descriptor.
     */
    explicit SocketInput(int sockfd);
    bool receive(string& line) override;
private:
    int sockfd;
};
#endif
