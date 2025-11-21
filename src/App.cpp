#include "App.h" 
#include "Utilities.h"
// For std::getline, std::cin
#include <iostream>  
using namespace std;
App::App(const map<string, ICommand*>& commands)
    : mCommands(commands)
{
}

void App::run() {
    string command;
    while (true) {
        // Read an entire line from standard input
        getline(cin, command);
        // Convert the line into tokens
        vector<string> tokens = Utilities::getToken(command);
        // Ignore empty input and return to the beginning of the loop
        if (tokens.empty()) {
            continue; 
        }
        // First token is the command name
        const string& name = tokens[0];
        // Unknown command, return to the beginning of the loop (ignore and wait for next input) - does'nt entered the if
        if (mCommands.count(name)){
            // Find the command in the map
            ICommand* cmd = mCommands[name];
            // Prepare arguments string: everything except the first token (the command name)
            string params = Utilities::removeLeading(command, name);
            // Execute the command, letting the command itself validate the arguments
            cmd->execute(params);
        }
    }
}
