#ifndef TCPSERVER_H
#define TCPSERVER_H
#include <functional>
#include "IExecutioner.h"
using namespace std;
class TcpServer {
public:
    // Type alias for the client handler (int = sockfd)
    using ClientHandler = function<void(int)>; 
    TcpServer(int port, IExecutioner& executor, ClientHandler handler);
    // Destructor: closes the listening socket if needed.
    ~TcpServer();
    // Returns true if the server initialized successfully (socket/bind/listen).
    bool isValid() const;
    // Main loop: accepts clients and dispatches them to the executor.
    void run(); 
private:
    int mPort;
    // The listening socket file descriptor.
    int mListenSock;
    IExecutioner& mExecutor;
    // Indicates if initialization succeeded.
    bool mIsValid;           
    // The handler for each client connection.
    ClientHandler mHandler;
    // Helper: initializes the listening socket.
    void initSocket();
};
#endif