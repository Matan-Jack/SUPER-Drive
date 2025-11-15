#ifndef APP_H
#define APP_H

#include <map>
#include "ICommand.h"

class App {
    public:
        // The constructor initializes the command map
        App(const std::map<std::string, ICommand*>& commands);
        // The main function of the app. Continuously reads user input and triggers commands
        void run();
    private:
        // Mapping from command names to command objects
        std::map<std::string, ICommand*> mCommands;
        // Helper function: splits a line into whitespace separated tokens
        std::vector<std::string> getToken(const std::string& command) const;
};
#endif
