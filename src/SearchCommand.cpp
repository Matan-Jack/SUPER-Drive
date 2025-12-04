#include "SearchCommand.h"
#include <fstream>
#include <iostream>
#include <string>
#include <filesystem>
#include "Utilities.h"
#include <algorithm>

using namespace std; 
namespace fs = std::filesystem;

// Constructor: initializes decompressor and loads the DRIVE environment variable
SearchCommand::SearchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the 'search' command: receives search text, finds files, displays them
void SearchCommand::execute(const string& arg) {
    if (arg.empty()) {
        outputDevice->send(BAD_REQ);
        return;
    }
    vector<pair<string, string>> files = fileManeger->getFiles();
    response res = {OK_STATUS, ""};
    for (auto& [name, content] : files) {
        string decompContent = compressor->decompress(content);
        if (isSubstring(decompContent, arg)) {
            res.msg += name;
            res.msg += ' ';
        }
    }
    if (res.msg.size()) res.msg.pop_back();
    outputDevice->send(res.toString());
}
// Helper function: returns true if 'substring' appears inside 'str'
bool SearchCommand::isSubstring(const string& str, const string& substring){
    // empty word is a substring of every string 
    if (substring.empty()) {
        return true;
    }
    size_t subSize= substring.size();
    size_t strSize = str.size();
    // can never be a substring if longer 
    if (subSize > strSize) {
        return false;
    }
    // Check for each possible starting point of the substring if it matches 
    for (size_t i = 0; i <= strSize -subSize; i++) {
        //Set a variable to true 
        bool match = true;
        //run on every character in substring 
        for (size_t j = 0; j < substring.size(); j++) {
            //if the jth character from the start of the substring is different signal false
            if (str[i + j] != substring[j]) {
                match = false;
                break; 
            }
        } 
        // if we found a math return true 
        if (match) {
            return true;
        }
    }
    //else return false 
    return false;
}