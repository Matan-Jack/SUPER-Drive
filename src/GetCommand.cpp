#include "GetCommand.h"
#include <fstream>
#include <iostream>
#include <string>
#include <filesystem>

using namespace std; 
namespace fs = std::filesystem;

// Constructor: initializes the decompressor and reads the DRIVE environment variable
GetCommand::GetCommand(ICompressor& decompressor)
    : decompressor(decompressor)       
{
    // Get base directory from environment variable
    const char* envPath = getenv("DRIVE");
    // If DRIVE is not defined, path remains empty
    if (envPath == nullptr) {
        return;
    }
    // Convert C-string to filesystem path object
    fs::path p(envPath);
    // Store the directory as a string
    path = p.string();    
}

// Executes the 'get' command: receives a file name, reads it, decompresses it, prints it
void GetCommand::execute(const vector<string>& args) {
    // Requires at least one argument (file name)
    if (args.size() < 1) {
        return;
    }
    // If DRIVE was not set properly, do nothing
    if (path.empty()) {
    return;
    }
    // Extract the requested file name
    string fileName = args[0];
    // Read + decompress the file contents
    string content = searchName(fileName);
    // Print the result to stdout
    display(content);
    return;
 }

 // Opens the file, reads its compressed content, and returns the decompressed text
 string GetCommand::searchName(const string& fileName) {
    // Construct full file path cleanly
    fs::path full = fs::path(path) / fileName;
    // Convert to string for ifstream
    string fullPath = full.string();
    ifstream file(fullPath);
    // Try to open the file
    if (!file) {
    //If file does not exist or cannot be opened then return empty string    
    return "";
    }
    string content;
    // Read entire file into 'content' 
    getline(file, content, '\0');
    file.close();
    // Return the decompressed content
    return decompressor.decompress(content);
 }

 // Prints the file's content to stdout
void GetCommand::display(const string& content){
    cout<< content<< endl;

}