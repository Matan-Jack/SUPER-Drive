#include "PatchCommand.h"
#include "Utilities.h"
using namespace std;
PatchCommand::PatchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm)
    : FileHandleCommand(comp, od, fm) {}

void PatchCommand::execute(const string& params) {
    // Implementation for patching a file based on params
    // Check if chaninge content or name
    response res = {"", ""};
    if (params.empty()) { // No parameters provided
        res.status = "400 Bad Request";
        res.msg = "No parameters provided for patching.";
        outputDevice->send(res.toString());
        return;
    }
    string body = params;
    // Extract the flag from the parameters
    string flag = Utilities::cutFirstWord(body);
    if ("-name" == flag) { // Change name
        string oldName = Utilities::cutFirstWord(body), newName = body;
        // Validate names
        if (oldName.empty() || newName.empty()) {
            res.status = "400 Bad Request";
            res.msg = "No old file name provided.";
            // Must return here, unable to proceed
            outputDevice->send(res.toString());
            return;
        }
        try {
            fileManeger->changeFileName(oldName, newName);
            res.status = "200 OK";
            res.msg = "File name changed successfully.";
        } catch (invalid_argument& ia) {
            // If something went wrong in the renaming
            string what = ia.what();
            // Check if the error was due to file not found or other reasons
            res.status = what.find("No such file: " + oldName) ?  "404 Not Found" : "400 Bad Request";
            res.msg = what;
        }
    } else if ("-content" == flag) { // Change content
        string fileName = Utilities::cutFirstWord(body), newContent = body;
        if (fileName.empty() || newContent.empty()) { // Validate inputs
            res.status = "400 Bad Request";
            res.msg = "No file name or new content provided.";
            // Must return here, unable to proceed
            outputDevice->send(res.toString());
            return;
        }
        try { // Try to write the new content to the file
            fileManeger->writeToFile(fileName, compressor->compress(newContent));
            res.status = "200 OK";
            res.msg = "File content updated successfully.";
        } catch (invalid_argument& ia) {
            res.status = "404 Not Found";
            res.msg = ia.what();
        }
    } else {
        res.status = "400 Bad Request";
        res.msg = "Invalid flag provided for patching.";
    }
    outputDevice->send(res.toString());
}