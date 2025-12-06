#ifndef APP_H
#define APP_H
#include <map>
#include "ICommand.h"
#include "IInputDevice.h"
#include "IOutputDevice.h"
using namespace std; 
class App {
    public:
        // The constructor initializes the command map and the prefered way of communication
        App(const map<string, ICommand*>& commands,
        IInputDevice& input,
        IOutputDevice& output);
        // The main function of the app. Continuously reads user input and triggers commands
        void run();
    private:
        // Mapping from command names to command objects
        map<string, ICommand*> mCommands;
        IInputDevice& mInput;
        IOutputDevice& mOutput;
        // case insensitive
        static void toUpper(string& s);
};
#endif
