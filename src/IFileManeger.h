#pragma once
#include <string>
#include <vector>

using namespace std;

// This interface defines classes that provide file management capabilities for the server.
class IFileManeger {
    public:
    virtual ~IFileManeger() = default;
    // Create a specified file.
    virtual bool createFile(string name, string content) = 0;
    // Optional method for creating directories.
    virtual bool createDirectory(string name) { return false; }
    // Checks if a file exists.
    virtual bool fileExist(string name)  = 0;
    // Reads the content of a specified file.
    virtual string readFile(string name) = 0;
    // Writes content to a specified file. Return the number of bytes that been wrote to the file.
    virtual size_t writeToFile(string name, string content) = 0;
    // Retrieves a list of files and thier content.
    virtual vector<pair<string, string>> getFiles() = 0;
    // Delete file
    virtual bool removeFile(string name) = 0;
    // Optional method for removing directories.
    virtual bool removeDirectory(string name) { return false; }
    // Change file or directory name
    virtual bool changeFileName(string oldName, string newName) = 0;
};