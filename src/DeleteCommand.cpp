#include "DeleteCommand.h"
#include "Utilities.h"
using namespace std;

DeleteCommand::DeleteCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

void DeleteCommand::execute(const string& arg) {
    if (arg.empty() || ' ' == arg[0]) {
        outputDevice->send(BAD_REQ);
        return;
    }

    string line = arg, fileName = Utilities::cutFirstWord(line);
    if (line.size()) {
        outputDevice->send(BAD_REQ);
        return;
    }
    string response = fileManeger->removeFile(fileName) ? "204 No Content" : NOT_FOUND;
    outputDevice->send(response);
}