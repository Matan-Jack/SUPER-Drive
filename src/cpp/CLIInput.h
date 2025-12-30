#ifndef CLIINPUT_H
#define CLIINPUT_H
#include "IInputDevice.h"
#include <iostream>
using namespace std; 
// CLIInput reads lines from std::cin.
class CLIInput : public IInputDevice {
public:
    bool receive(string& line) override;
};
#endif