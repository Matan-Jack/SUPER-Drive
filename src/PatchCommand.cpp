#include "PatchCommand.h"
#include "Utilities.h"
#include <stdexcept>
using namespace std;

PatchCommand::PatchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

void PatchCommand::execute(const string& params) {
    string body = params;
    if (body.empty()) {
        outputDevice->send(BAD_REQ);
        return;
    }

    string flag = Utilities::cutFirstWord(body);

    if (flag == "-name") {
        handleNamePatch(body);
    } else if (flag == "-content") {
        handleContentPatch(body);
    } else {
        outputDevice->send(BAD_REQ);
    }
}

void PatchCommand::handleNamePatch(string& params) {
    string oldName = Utilities::cutFirstWord(params);
    string newName = params;

    if (oldName.empty() || newName.empty()) {
        outputDevice->send(BAD_REQ);
        return;
    }

    try {
        fileManeger->changeFileName(oldName, newName);
        outputDevice->send(OK_STATUS);
    } catch (const invalid_argument& ia) {
        string what = ia.what();
        if (what.find("No such file") != string::npos) {
            outputDevice->send(NOT_FOUND);
        } else {
            outputDevice->send(BAD_REQ);
        }
    }
}

void PatchCommand::handleContentPatch(string& params) {
    string fileName = Utilities::cutFirstWord(params);
    string newContent = params;

    if (fileName.empty() || newContent.empty()) {
        outputDevice->send(BAD_REQ);
        return;
    }

    try {
        fileManeger->writeToFile(fileName, compressor->compress(newContent));
        outputDevice->send(OK_STATUS);
    } catch (const invalid_argument& ia) {
        outputDevice->send(NOT_FOUND);
    }
}