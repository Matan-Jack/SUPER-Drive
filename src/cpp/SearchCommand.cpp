#include "SearchCommand.h"
#include <algorithm>

using namespace std; 

// Constructor: the constructor of FileHandleCommand
SearchCommand::SearchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the 'search' command: receives search text, finds files, send the list
void SearchCommand::execute(const string& arg) {
    // Check if the argument (search text) is empty
    if (arg.empty()) {
        // If empty, send a bad request response and return
        outputDevice->send(BAD_REQ);
        return;
    }
    // Retrieve all files from the file manager
    vector<pair<string, string>> files = fileManeger->getFiles();
    response res = {OK_STATUS, ""};
    // Iterate through each file
    for (auto& [name, content] : files) {
        // Decompress the content of the current file
        string decompContent = compressor->decompress(content);
        // Check if the search argument is a substring of the file's name OR its decompressed content
        if (name.find(arg) != string::npos || decompContent.find(arg) != string::npos) {
            // If it is, append the file name to the response message
            res.msg += name;
            res.msg += ' ';
        }
    }
    // If there are file names in the response message, remove the trailing space
    if (res.msg.size()) res.msg.pop_back();
    // Send the final response to the output device
    outputDevice->send(res.toString());
}