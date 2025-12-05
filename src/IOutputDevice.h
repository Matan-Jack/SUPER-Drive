#pragma once
#include <string>
/*
 * IOutputDevice is interface for output devices classes that allow the program to
 * send thier output as a string and add also option to error messeges if needed
*/
class IOutputDevice {
    public:
    virtual ~IOutputDevice() = default;
    virtual bool send(std::string msg) = 0;
    // Default error function is just to send the error, implement that methoed only
    // if need different handle for error messeges
    virtual bool error(std::string err) {send(err);}
};