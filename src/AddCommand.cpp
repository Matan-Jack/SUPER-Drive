#include "AddCommand.h"
#include <fstream>
#include <filesystem>
#include "Utilities.h"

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
void AddCommand::execute(const string& args) {
    //check if string is empty, meaning not enough arguments.
    if (args.empty()) {
        return;
    }
    if (args[0]== ' '){
        return;
    }
    vector<string> tokens = Utilities::getToken(args); 
    // Command requires at least two arguments: file name + content
    if (tokens.size() < 2) {
        return;
    }
    // If DRIVE was not set yet, do nothing
    if (path.empty()) {
        return;
    }
    // Extract file name and raw content from arguments
    string fileName = tokens[0];

    // make sure the contents is saved as a single string, from the second argument (excluding the name of the file) to the end.  
    string content = Utilities::removeLeading(args, fileName);
    if (content.empty()) {
        return;
    }
    // Create the file and write the content
    add(fileName,content);
    return;
 }

// Creates a file with the given name and writes compressed content into it
 void AddCommand::add(const string& fileName, const string& content){

    // Build full file path from base path + fileName
    fs::path full = fs::path(path) / fileName;
    // check to see if file already exists, if yes do nothing. 
    if (fs::exists(full)) {
        return;
    }
    // Convert filesystem::path to std::string for ofstream
    string fullPath = full.string();
    // Open the file for writing
    ofstream outputFile(fullPath);
    // If the file could not be created or opened, stop
    if (!outputFile) {
        return;
    }
    // Compress the content using the provided compressor
    string compressedContent = compressor.compress(content);

    // Write the compressed content into the file
    outputFile << compressedContent;
    // Close the file 
    outputFile.close();
    return;
 }