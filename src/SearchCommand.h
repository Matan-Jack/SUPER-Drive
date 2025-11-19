#ifndef SEARCHCOMMAND_H
#define SEARCHCOMMAND_H
#include "ICompressor.h"
#include "ICommand.h"

class SearchCommand : public ICommand {
    public:
        SearchCommand(ICompressor& decompressor);
        void execute(const std::vector<std::string>& args) override;
    protected:
        virtual std::vector<std::string> searchContent(const std::string& content);
        virtual bool isSubstring(const std::string& str, const std::string& substring); 
        virtual void display(std::vector<std::string> fileNames);
        ICompressor& decompressor;
        std::string path;
};
#endif
