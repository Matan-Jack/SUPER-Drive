#include "PatchCommand.h"
#include "Utilities.h"
#include <stdexcept>
using namespace std;

PatchCommand::PatchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

void PatchCommand::execute(const string& params) {
    string body = params;
    // extract the flag
    string flag = Utilities::cutFirstWord(body);

    if (flag == "-name") {
        handleNamePatch(body);
    } else if (flag == "-content") {
        handleContentReplace(body);
    } else if (flag == "-appeand") {
        handleContentPatch(body);
    } else { // Invalid flag
        outputDevice->send(BAD_REQ);
    }
}

void PatchCommand::handleNamePatch(string& params) {
    // extract old and new names
    string oldName = Utilities::cutFirstWord(params);
    string newName = Utilities::cutFirstWord(params);

    if (!params.empty() || oldName.empty() || newName.empty()) { // Extra args or missing args
        outputDevice->send(BAD_REQ);
        return;
    }

    try {
        // Attempt to change the file name with FileManeger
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

void PatchCommand::handleContentReplace(string& params) {
    string fileName = Utilities::cutFirstWord(params);
    string newContent = params; // The rest is the new content
    if (fileName.empty() || newContent.empty() || !fileManeger->fileExist(fileName)) { // Missing args or file doesn't exist
        outputDevice->send(BAD_REQ);
        return;
    }
    try {
        // Replace the file content using FileManeger
        fileManeger->createFile(fileName, compressor->compress(newContent));
        outputDevice->send(OK_STATUS);
    } catch (const invalid_argument& ia) {
        outputDevice->send(NOT_FOUND);
    }
}

void PatchCommand::handleContentPatch(string& params) {
    string fileName = Utilities::cutFirstWord(params);
    string newContent = params; // The rest is the new content

    if (fileName.empty() || newContent.empty()) { // Missing args
        outputDevice->send(BAD_REQ);
        return;
    }

    try {
        // Append the new content to the file using FileManeger
        fileManeger->writeToFile(fileName, compressor->compress(newContent));
        outputDevice->send(OK_STATUS);
    } catch (const invalid_argument& ia) {
        outputDevice->send(NOT_FOUND);
    }
}