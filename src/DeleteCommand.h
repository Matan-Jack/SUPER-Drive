#pragma once 
#include "FileHandleCommand.h"

class DeleteCommand: public FileHandleCommand {
    public:
    DeleteCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
    void execute(const string& arg) override;
};