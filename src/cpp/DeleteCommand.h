#pragma once
#include "FileHandleCommand.h"
using namespace std;

// DeleteCommand class: Handles the deletion of files.
// Inherits from FileHandleCommand, providing access to compressor, output device, and file manager.
class DeleteCommand : public FileHandleCommand {
public:
    // Constructor: Initializes the DeleteCommand with necessary components.
    DeleteCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
    // Executes the delete command.
    // Takes the file name as an argument and attempts to delete it.
    void execute(const string& arg);
};