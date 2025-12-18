#pragma once
#include "FileHandleCommand.h"

// PatchCommand is responsible for handling patch requests to update file contents or metadata.
class PatchCommand : public FileHandleCommand {
public:
// Constructor to initialize Patchcommand with FileHandleCommand dependencies.
    PatchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
    /*
     Patch Command expects params in the following format:
     - For changing file or directory name:
       "-name <old_file_name> <new_file_name>"
    - For replacing file content entirely:
       "-content <file_name> <new_content>"
     - For appending to the file new content:
       "-appeand <file_name> <new_content>"
    */
    void execute(const std::string& params) override;
private:
    void handleNamePatch(std::string& params);
    void handleContentReplace(string& params);
    void handleContentPatch(std::string& params);
};