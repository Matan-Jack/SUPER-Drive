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
        outputDevice->send(BAD_REQ);
        return;
    }
    string content = arg;
    string fileName = Utilities::cutFirstWord(content);
    try {
        fileManeger->createFile(fileName, compressor->compress(content));
    } catch (invalid_argument ia) {
        // Add for debugging
        // cout << ia.what();
        outputDevice->send(BAD_REQ);
        return;
    } catch (runtime_error err) {
        // Add for debugging
        // cerr << err.what();
        outputDevice->send(SERVER_ERROR);
    }
    outputDevice->send(OK_CREATE);
}