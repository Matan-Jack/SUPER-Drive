#include "SearchCommand.h"
#include <fstream>
#include <iostream>
#include <string>
#include <filesystem>
#include "Utilities.h"

using namespace std; 
namespace fs = std::filesystem;

// Constructor: initializes decompressor and loads the DRIVE environment variable
SearchCommand::SearchCommand(ICompressor& decompressor)
    : decompressor(decompressor)       
{
    // Get the base directory path from the environment variable DRIVE
    const char* envPath = getenv("DRIVE");
    // If DRIVE is not defined, leave path empty and exit constructor
    if (envPath == nullptr) {
        return;
    }
    // Convert string to filesystem path object to access it's attributes later on.
    fs::path p(envPath);
    // Store directory path as a string
    path = p.string();    
}

// Executes the 'search' command: receives search text, finds files, displays them
void SearchCommand::execute(const vector<string>& args) {

    // Command must have at least one argument: the text to search for
    if (args.size() < 1) {
        return;
    }
    // If DRIVE path is empty, do nothing
    if (path.empty()) {
    return;
    }
    // Extract the substring to search inside the decompressed contents, using the join method to turn it into a single string. 
    string content = Utilities::join(args);

    // Perform search on all files and get vector of matching file names
    vector<string> names = searchContent(content);
    // Display matching file names
    display(names);
    return;
}

// Searches inside all files under DRIVE folder and returns a list of matches
vector<string> SearchCommand::searchContent(const string& content){

    // Create a local vector to store matching file names
    vector<string> results;

    // If path is invalid, return empty results
    if (path.empty()) {
        return results;
    }

    // Iterator pointing to the first file in the directory
    fs::directory_iterator fileIterator(path);
    // End iterator representing "no more files"
    fs::directory_iterator end;

    // Loop through all files in the directory
    while (fileIterator!=end){

        // Get current directory entry (file or folder)
        fs::directory_entry curFile = *fileIterator;
        // Process only regular files, skip directories
        if (curFile.is_regular_file()){

            // Extract the full filesystem path of the file
            fs::path filePath = curFile.path();
            // Extract only the file name (without leading path)
            string fileName = filePath.filename().string();
            // Convert full path to string for ifstream
            string fullPath = filePath.string();
            // Try to open the file
            ifstream file(fullPath);
            // If cannot open, skip this file and continue with next
            if(!file){
               fileIterator++;
               continue;
            }
            // Read the entire compressed contents of the file
            string compressed;
            getline(file, compressed, '\0');
            // Decompress text inside the file
            string decompressed = decompressor.decompress(compressed);

            // Check whether substring appears in the decompressed content
            if (isSubstring(decompressed, content)) {
                    results.push_back(fileName);
            }
        }
        // Advance iterator to the next file
        fileIterator++;
    }
    // Return list of matching file names
    return results;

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

// Displays all matching file names, one per line
void SearchCommand::display(vector<string> fileNames){
    for (size_t i = 0; i < fileNames.size(); ++i) {
    cout << fileNames[i];
        if(i+1 < fileNames.size()){
            cout<< " ";
        }
    }
    cout << endl;
}
