#ifndef SEARCHCOMMAND_H
#define SEARCHCOMMAND_H
#include "FileHandleCommand.h"

class SearchCommand : public FileHandleCommand {
    public:
        SearchCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm);
        void execute(const std::string& args) override;
    protected:
        virtual bool isSubstring(const std::string& str, const std::string& substring); 
};
#endif
