#ifndef ADDCOMMAND_H
#define ADDCOMMAND_H
#include "ICompressor.h"
#include "ICommand.h"

class AddCommand : public ICommand {
    public:
        AddCommand(ICompressor& compressor);
        void execute(const std::vector<std::string>& args) override;
    protected:
        virtual void add(const std::string& fileName, const std::string& content, const std::string& folder);
        ICompressor& compressor;
};
#endif
