#ifndef SOCKETOUTPUT_H
#define SOCKETOUTPUT_H
#include "IOutputDevice.h"
using namespace std; 
/*
 * SocketOutput sends line based output over a TCP socket.
 * It ensures that each message ends with '\n'.
 */
class SocketOutput : public IOutputDevice {
public:
    explicit SocketOutput(int sockfd);
    bool send(const string& msg) override;
private:
    int sockfd;
};
#endif
