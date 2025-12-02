#include "AddCommand.h"
#include <fstream>
#include <filesystem>
#include "Utilities.h"

using namespace std;
namespace fs = std::filesystem; 

// Constructor: the constructor of FileHandleCommand
AddCommand::AddCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the 'add' command: compress content and write it to a file
void AddCommand::execute(const string& arg) {
    if (arg.empty() || ' ' == arg[0]) {
        outputDevice->send(BAD_REQ);
        return;
    }
    string content = arg;
    string fileName = Utilities::cutFirstWord(content);
    try {
        fileManeger->createFile(fileName, compressor->compress(content));
    } catch (invalid_argument ia) {
        // Add for debugging
        // cerr << ia.what();
        outputDevice->send(BAD_REQ);
        return;
    }
    outputDevice->send("201 Created");
}