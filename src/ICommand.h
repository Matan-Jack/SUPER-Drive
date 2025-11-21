#ifndef ICOMMAND_H
#define ICOMMAND_H
#include <string>
#include <vector>

class ICommand{
    public:
        virtual void execute(const std::string& params) = 0;
};
#endif