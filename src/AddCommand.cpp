#include "AddCommand.h"
#include <fstream>
#include <filesystem>

using namespace std;
namespace fs = std::filesystem; 

// Constructor: initializes compressor and loads the DRIVE environment variable
AddCommand::AddCommand(ICompressor& compressor)
    : compressor(compressor)       
{
    // Read the DRIVE environment variable
    const char* envPath = getenv("DRIVE");
    // If DRIVE is not defined, do nothing and leave path empty
    if (envPath == nullptr) {
        return;
    }
    // Convert char* path into a filesystem::path object to access its methods later 
    fs::path p(envPath);
    // Save the directory path as a string for later use 
    path = p.string();    
    

}

// Executes the 'add' command: compress content and write it to a file
void AddCommand::execute(const vector<string>& args) {

    // Command requires at least two arguments: file name + content
    if (args.size() < 2) {
        return;
    }
    // If DRIVE was not set yet, do nothing
    if (path.empty()) {
    return;
    }
    // Extract file name and raw content from arguments
    string fileName = args[0];
    string content = args[1];

    // Compress the content using the provided compressor
    string compressedContent = compressor.compress(content);

    // Create the file and write the compressed content
    add(fileName,compressedContent);
    return;
 }

// Creates a file with the given name and writes compressed content into it
 void AddCommand::add(const string& fileName, const string& content){

    // Build full file path from base path + fileName
    fs::path full = fs::path(path) / fileName;
    // Convert filesystem::path to std::string for ofstream
    string fullPath = full.string();
    // Open the file for writing (overwrites existing file)
    ofstream outputFile(fullPath);
    // If the file could not be created or opened, stop
    if (!outputFile) {
        return;
    }
    // Write the compressed content into the file
    outputFile << content;
    // Close the file 
    outputFile.close();
    return;
 }