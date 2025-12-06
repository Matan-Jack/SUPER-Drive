#include "DeleteCommand.h"
using namespace std;

#define NO_CONTENT "204 No Content"

// Constructor: the constructor of FileHandleCommand
DeleteCommand::DeleteCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the delete command.
// This function handles the logic for deleting a specified file.
void DeleteCommand::execute(const string& arg) {
    string res;
    // Check for invalid arguments (empty or starts with a space).
    if (arg.empty() || ' ' == arg[0]) res = BAD_REQ;

    // Check if the file exists before attempting to delete.
    else if (!fileManeger->fileExist(arg)) res = NOT_FOUND;
    
    // Attempt to remove the file.
    else if (!fileManeger->removeFile(arg)) res = SERVER_ERROR;

    // If all checks pass and deletion is successful.
    else res = NO_CONTENT;

    // Send the determined response to the output device.
    outputDevice->send(res);
}