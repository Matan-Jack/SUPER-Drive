#ifndef SOCKETINPUT_H
#define SOCKETINPUT_H
#include "IInputDevice.h"
#include <string>
using namespace std;  
/*
 * SocketInput reads line based input from a TCP socket.
 * It reads byte by byte until it encounters '\n', and returns
 * the line WITHOUT the trailing '\n'.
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
