#pragma once

#include "ICommand.h"
#include "IOutputDevice.h"
#include "IFileManeger.h"
#include "ICompressor.h"
#include <iostream>
using namespace std;

#define BAD_REQ "400 Bad Request"
#define NOT_FOUND "404 Not Found"
#define OK_STATUS "200 Ok"
#define SERVER_ERROR "500 Internal Server Error"

class FileHandleCommand : public ICommand {
    protected:
    ICompressor* compressor;
    IOutputDevice* outputDevice;
    IFileManeger* fileManeger;
    public:
    FileHandleCommand(ICompressor* comp, IOutputDevice* od, IFileManeger* fm): compressor(comp), outputDevice(od), fileManeger(fm)
    {}
};

struct response {
    string status;
    string msg;
    string toString() {
        return status + "\n\n" + msg; // I removed one /n to match the JSONOutput format
    }
};