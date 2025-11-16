#include "AddCommand.h"
#include <fstream>

using namespace std; 

AddCommand::AddCommand(ICompressor& compressor)
    : compressor(compressor)       
{
}

void AddCommand::execute(const std::vector<std::string>& args) {
    if (args.size() < 2) {
        return;
    }
    string fileName = args[0];
    string content = args[1];
    string compressedContent = compressor.compress(content);
    const char* saveTo = getenv("DRIVE");
    if (saveTo==nullptr) {
        return;
    }
    string folder = saveTo;;
    add(fileName,compressedContent,folder);
    return;
 }

 void AddCommand::add(const std::string& fileName, const std::string& content, const std::string& folder){

    string fullPath = folder + "/" + fileName;
    ofstream outputFile(fullPath);
    if (!outputFile) {
        throw std::runtime_error("Failed to create file: " + fullPath);
    }
    outputFile << content;
 }