#ifndef ICOMMAND_H
#define ICOMMAND_H
#include <string>
#include <vector>

class ICommand{
    public:
        virtual void execute(const std::vector<std::string>& args) = 0;
};
#endif