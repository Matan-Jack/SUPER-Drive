#include "GetCommand.h"
#include "Utilities.h"

using namespace std; 

GetCommand::GetCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

// Executes the 'get' command: receives a file name, reads it, decompresses it, prints it
void GetCommand::execute(const string& arg) {
    if (arg.empty() || ' ' == arg[0]) {
        outputDevice->send(BAD_REQ);
    }
    
    string line = arg, fileName = Utilities::cutFirstWord(line);
    if (!fileManeger->fileExist(fileName)) {
        outputDevice->send(NOT_FOUND);
        return;
    }
    string content = fileManeger->readFile(fileName);
    content = compressor->decompress(content);
    response res = {OK_STATUS, content};
    outputDevice->send(res.toString());
}