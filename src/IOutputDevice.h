#ifndef IOUTPUTDEVICE_H
#define IOUTPUTDEVICE_H
#include <string>
/*
 * IOutputDevice is interface for output devices classes that allow the program to
 * send thier output as a string and add also option to error messeges if needed
*/
class IOutputDevice {
    public: 
        virtual ~IOutputDevice() = default;
        virtual bool send(std::string msg) = 0;
};
#endif
