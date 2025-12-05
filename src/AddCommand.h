#ifndef ADDCOMMAND_H
#define ADDCOMMAND_H
#include "FileHandleCommand.h"

class AddCommand : public FileHandleCommand {
    public:
        AddCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
        void execute(const std::string& args) override;
};
#endif
