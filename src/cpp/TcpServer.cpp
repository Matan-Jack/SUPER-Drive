#include "TcpServer.h"
#include <sys/socket.h>   
#include <netinet/in.h>   
#include <unistd.h>       
using namespace std;
TcpServer::TcpServer(int port, IExecutioner& executor, ClientHandler handler)
    : mPort(port),          
      mListenSock(-1),  
      mIsValid(false),    
      mExecutor(executor),  
      mHandler(move(handler)) // Save the handler function
{
    // Initialize the listening socket.
    initSocket();
}
// Returns true if the server is ready to accept connections.
bool TcpServer::isValid() const {
    return mIsValid;
}
TcpServer::~TcpServer() {
    // If the listening socket is valid (not -1),
    // we close it before destroying the server.
    if (mListenSock != -1) {
        ::close(mListenSock);
    }
}
// Initializes the listening socket.
void TcpServer::initSocket() {
    // Create a TCP socket (IPv4, stream).
    mListenSock = ::socket(AF_INET, SOCK_STREAM, 0);
    // If socket() failed, mark as invalid and return.
    if (mListenSock < 0) {
        mIsValid = false;
        return;
    }
    // Allow reusing the address quickly after the program restarts.
    int opt = 1;
    ::setsockopt(mListenSock, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
    // Prepare the address structure.
    sockaddr_in addr{};
    // IPv4
    addr.sin_family = AF_INET;              
    addr.sin_addr.s_addr = INADDR_ANY;      
    addr.sin_port = htons(static_cast<uint16_t>(mPort)); 
    // Bind the socket to the given port.
    if (::bind(mListenSock, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) < 0) {
        // On failure, close the socket and mark as invalid.
        ::close(mListenSock);
        mListenSock = -1;
        mIsValid = false;
        return;
    }
    // Start listening with a maximum backlog defined by the system.
    if (::listen(mListenSock, SOMAXCONN) < 0) {
        // On failure, close the socket and mark as invalid.
        ::close(mListenSock);
        mListenSock = -1;
        mIsValid = false;
        return;
    }
    // If we reached here, everything succeeded.
    mIsValid = true;
}
// Run the server loop.
void TcpServer::run() {
    // If initialization failed, do nothing.
    if (!mIsValid) {
        return;
    }
    // Infinite loop: accept new clients.
    while (true) {
        // Structure to hold the client's address
        sockaddr_in clientAddr{};
        socklen_t clientLen = sizeof(clientAddr);
        // Accept a new client connection.
        int clientSock = ::accept(
            mListenSock,                           
            reinterpret_cast<sockaddr*>(&clientAddr), 
            &clientLen                             
        );
        // If accept() failed, skip this iteration and try again.
        if (clientSock < 0) {
            continue;
        }
        // We store the socket in a local variable so we can capture it in a lambda.
        int sockForTask = clientSock;
        // Ask the executor to run the handler function for this client in a separate thread
        mExecutor.execute(mHandler, clientSock);
    }
}