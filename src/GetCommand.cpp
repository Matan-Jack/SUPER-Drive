#include "GetCommand.h"
using namespace std; 

// Constructor: the constructor of FileHandleCommand
GetCommand::GetCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm) :
    FileHandleCommand(comp, od, fm) {}
// Executes the 'get' command: receives a file name, reads it, decompresses it, send content
void GetCommand::execute(const string& arg) {
    // Validate the input argument: it must not be empty or start with a space
    if (arg.empty() || ' ' == arg[0]) {
        // If invalid, send a bad request response to the output device
        outputDevice->send(BAD_REQ);
        return;
    }

    try {
        // Attempt to read the file content using the file manager
        string content = fileManeger->readFile(arg);
        // Decompress the retrieved content
        string decompressedContent = compressor->decompress(content);
        // Create a successful response with the decompressed content
        response res = {OK_STATUS, decompressedContent};
        // Send the response string to the output device
        outputDevice->send(res.toString());
    } catch (invalid_argument ia) {
        // Catch invalid_argument exceptions, typically meaning the file was not found
        outputDevice->send(NOT_FOUND);
    } catch (runtime_error err) {
        // Catch runtime_error exceptions, indicating other server-side issues
        // Send a server error response to the output device
        outputDevice->send(SERVER_ERROR);
    }
 }
