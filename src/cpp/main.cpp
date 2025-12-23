#include <cstdlib>    
#include <string>    
#include <map>    
#include <unistd.h>   
#include <cstdlib>
#include "TcpServer.h"  
#include "PollThreadExecutioner.h"
#include "SocketInput.h"
#include "SocketOutput.h"
#include "ICommand.h"
#include "AddCommand.h"
#include "GetCommand.h"
#include "SearchCommand.h"
#include "DeleteCommand.h"
#include "PatchCommand.h"
#include "RLECompressor.h"
#include "LocalFileManeger.h"
#include "App.h"
using namespace std;
int main(int argc, char* argv[]) {
    // The server expects exactly one argument: the port number.
    if (argc != 2) {
        // No printing to stdout/stderr as requested.
        return 1; // Exit with error code.
    }
    // Convert the port argument from string to int.
    int port = atoi(argv[1]);
    // If conversion failed or port is not positive, exit with error.
    if (port <= 0) {
        return 1;
    }
    // The folder from an environment variable.
    const char* driveEnv = getenv("DRIVE");
    if (!driveEnv) {
        return 1;
    } 
    string basePath = driveEnv;
    LocalFileManeger::setDirPath(basePath);
    // Create an executor that will run each client handler in a separate thread.
    PollThreadExecutioner executor(3);
    // Define the client handler as a lambda function.
    // This function will be called for each accepted client socket.
    auto handler = [](int clientSock) {
        // Create one compressor instance shared by all commands
        RLECompressor compressor;
        // singleton
        IFileManeger* fileManager = LocalFileManeger::getInstance();
        // Wrap the client socket with our input and output device classes.
        SocketInput  inputD(clientSock);   // Reads lines from the socket
        SocketOutput outputD(clientSock);  // Sends lines to the socket
        AddCommand* POST = new AddCommand(&compressor, &outputD, fileManager);
        GetCommand* GET = new GetCommand(&compressor, &outputD, fileManager);
        SearchCommand* SEARCH = new SearchCommand(&compressor, &outputD, fileManager);
        DeleteCommand* DELETE = new DeleteCommand(&compressor, &outputD, fileManager);
        PatchCommand* PATCH = new PatchCommand(&compressor, &outputD, fileManager);
        // Create a map from command names (UPPERCASE strings) to ICommand*.
        map<string, ICommand*> commands;
        // insert the command into the map
        commands["POST"] = POST;
        commands["GET"] = GET;
        commands["DELETE"] = DELETE;
        commands["SEARCH"] = SEARCH;
        commands["PATCH"] = PATCH;
        // Create an App instance for this specific client.
        // The App will use the commands map and the input/output devices.
        App app(commands, inputD, outputD);
        // Run the main loop: read commands from this client and execute them.
        // This loop will end when the client closes the connection
        app.run();
        // After the loop ends, we should clean up the command objects.
        for (auto& pair : commands) {
            delete pair.second;
        }
        // Close the client socket.
        ::close(clientSock);
    };
    // Create the TCP server object with the chosen port, executor, and handler.
    TcpServer server(port, executor, handler);
    // If the server failed to initialize (socket/bind/listen),
    // we exit with error code 1.
    if (!server.isValid()) {
        return 1;
    }
    // Start the server loop.
    server.run();
    // Normally, we will never reach this line,
    // but we return 0 to indicate success.
    return 0;
}
