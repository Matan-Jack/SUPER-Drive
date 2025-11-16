#ifndef SEARCHCOMMAND_H
#define SEARCHCOMMAND_H
#include "ICompressor.h"
#include "ICommand.h"

class SearchCommand : public ICommand {
    public:
        SearchCommand(ICompressor& compressor);
        void execute(const std::vector<std::string>& args) override;
    protected:
        virtual std::vector<std::string>& searchContent(const std::string& content);
        virtual void display(std::vector<std::string>& fileNames);
        ICompressor& compressor;
};
#endif
