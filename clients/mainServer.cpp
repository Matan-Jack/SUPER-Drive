#include <cstdlib>    
#include <string>    
#include <map>    
#include <unistd.h>   
#include <cstdlib>
#include "TcpServer.h"  
#include "IExecutioner.h"
#include "SimpleExecutioner.h"
#include "SocketInput.h"
#include "SocketOutput.h"
#include "App.h"
#include "ICommand.h"
#include "AddCommand.h"
#include "GetCommand.h"
#include "SearchCommand.h"
#include "DeleteCommand.h"
#include "RLECompressor.h"
#include "LocalFileManeger.h"  
#include "IFileManeger.h"   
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
    SimpleExecutioner executor;
    // Define the client handler as a lambda function.
    // This function will be called for each accepted client socket.
    auto handler = [](int clientSock) {
        // Create one compressor instance shared by all commands
        RLECompressor compressor;
        // singleton
        IFileManeger* fileManager = LocalFileManeger::getInstance();
        // Wrap the client socket with our input and output device classes.
        SocketInput  input(clientSock);   // Reads lines from the socket
        SocketOutput output(clientSock);  // Sends lines to the socket
        AddCommand* POST = new AddCommand(&compressor, &output, fileManager);
        GetCommand* GET = new GetCommand(&compressor, &output, fileManager);
        SearchCommand* SEARCH = new SearchCommand(&compressor, &output, fileManager);
        DeleteCommand* DELETE = new DeleteCommand(&compressor, &output, fileManager);
        // Create a map from command names (UPPERCASE strings) to ICommand*.
        map<string, ICommand*> commands;
        // insert the command into the map
         commands["POST"] = POST;
         commands["GET"] = GET;
         commands["DELETE"] = DELETE;
         commands["SEARCH"] = SEARCH;
        // Create an App instance for this specific client.
        // The App will use the commands map and the input/output devices.
        App app(commands, input, output);
        // Run the main loop: read commands from this client and execute them.
        // This loop will end when the client closes the connection
        app.run();
        // After the loop ends, we should clean up the command objects.
        for (auto& pair : commands) {
            delete pair.second; // Delete each ICommand* we created.
        }
        // Finally, close the client socket.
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
