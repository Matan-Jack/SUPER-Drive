#ifndef SEARCHCOMMAND_H
#define SEARCHCOMMAND_H
#include "FileHandleCommand.h"

/*
    SearchCommand class: Inherits from FileHandleCommand to implement the 'search' command.
    It searches for files whose names or contents contain a specified substring.
    The command sends a list of matching file names.
*/
class SearchCommand : public FileHandleCommand {
    public:
        SearchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
        void execute(const std::string& arg) override;
};
#endif
