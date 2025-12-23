#ifndef CLIOUTPUT_H
#define CLIOUTPUT_H
#include "IOutputDevice.h"
#include <iostream>
using namespace std;  
// CLIOutput writes lines to std::cout
class CLIOutput : public IOutputDevice {
public:
    bool send(const std::string& msg) override;
};
#endif