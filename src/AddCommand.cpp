#include "AddCommand.h"
#include <fstream>
#include <filesystem>
#include "Utilities.h"

using namespace std;
namespace fs = std::filesystem;

#define OK_CREATE "201 Created"

// Constructor: the constructor of FileHandleCommand
AddCommand::AddCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the 'add' command: compress content and write it to a file
void AddCommand::execute(const string& arg) {
    if (arg.empty() || ' ' == arg[0]) {
        response res = {BAD_REQ, "No file name or content provided."};
        outputDevice->send(res.toString());
        return;
    }
    // Split the file name and the content
    string content = arg, fileName = Utilities::cutFirstWord(content);
    // If no content send bad request
    if (fileManeger->fileExist(fileName) || content.empty()) {
        outputDevice->send(BAD_REQ);
        return;
    }
    try {
        fileManeger->createFile(fileName, compressor->compress(content));
    } catch (invalid_argument ia) {
        // Add for debugging
        // cout << ia.what();
        response res = {BAD_REQ, ia.what()};
        outputDevice->send(res.toString());
        return;
    } catch (runtime_error err) {
        // Add for debugging
        // cerr << err.what();
        response res = {SERVER_ERROR, err.what()};
        outputDevice->send(res.toString());
    }
    outputDevice->send(OK_CREATE);
}