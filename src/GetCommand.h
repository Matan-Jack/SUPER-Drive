#ifndef GETCOMMAND_H
#define GETCOMMAND_H
#include "FileHandleCommand.h"

class GetCommand : public FileHandleCommand {
    public:
        GetCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
        void execute(const std::string& args) override;
};
#endif
