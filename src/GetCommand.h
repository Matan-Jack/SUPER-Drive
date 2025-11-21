#ifndef GETCOMMAND_H
#define GETCOMMAND_H
#include "ICompressor.h"
#include "ICommand.h"

class GetCommand : public ICommand {
    public:
        GetCommand(ICompressor& decompressor);
        void execute(const std::vector<std::string>& args) override;
    protected:
        virtual std::string searchName(const std::string& fileName);
        virtual void display(const std::string& content);
        ICompressor& decompressor;
        std::string path;
};
#endif
