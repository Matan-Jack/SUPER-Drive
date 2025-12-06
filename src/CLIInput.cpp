#include "CLIInput.h"
using namespace std;  
bool CLIInput::receive(string& line) {
    if (!getline(cin, line)) {
        // EOF or error
        return false;
    }
    // std::getline removes the '\n' automatically
    return true;
}