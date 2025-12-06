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
        if (isSubstring(name, arg) || isSubstring(decompContent, arg)) {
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
// Helper function: returns true if 'substring' appears inside 'str'
bool SearchCommand::isSubstring(const string& str, const string& substring){
    // An empty substring is considered a substring of every string
    if (substring.empty() || str.empty()) {
        return false;
    }
    size_t subSize= substring.size();
    size_t strSize = str.size();
    // If the substring is longer than the main string, it cannot be a substring
    if (subSize > strSize) {
        return false;
    }
    // Iterate through the main string to find a potential starting point for the substring
    for (size_t i = 0; i <= strSize -subSize; i++) {
        // Assume a match until a character mismatch is found
        bool match = true;
        // Compare characters from the current position 'i' in 'str' with 'substring'
        for (size_t j = 0; j < substring.size(); j++) {
            // If characters do not match, set match to false and break the inner loop
            if (str[i + j] != substring[j]) {
                match = false;
                break; 
            }
        } 
        // If a full match is found for the substring, return true
        if (match) {
            return true;
        }
    }
    // If no match is found after checking all possible starting points, return false
    return false;
}