#pragma once
#include "FileHandleCommand.h"

// PatchCommand is responsible for handling patch requests to update file contents or metadata.
class PatchCommand : public FileHandleCommand {
public:
// Constructor to initialize Patchcommand with FileHandleCommand dependencies.
    PatchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
    void execute(const std::string& params) override;
};