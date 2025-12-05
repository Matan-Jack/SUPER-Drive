#ifndef IOUTPUTDEVICE_H
#define IOUTPUTDEVICE_H
#include <string>
using namespace std; 
/*
 * IOutputDevice is interface for output devices classes that allow the program to
 * send thier output as a string and add also option to error messeges if needed
*/
class IOutputDevice {
    public: 
        virtual ~IOutputDevice() = default;
        virtual bool send(const string& msg) = 0;
};
#endif
