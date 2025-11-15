#include "App.h"
// For std::istringstream
#include <sstream>  
// For std::getline, std::cin
#include <iostream>  

App::App(const std::map<std::string, ICommand*>& commands)
    : m_commands(commands)
{
}

// Split a string into whitespace separated tokens
std::vector<std::string> App::getToken(const std::string& command) const {
    std::vector<std::string> tokens;
    //Creates a stream from the string- allows me to read it word by word as if it were regular input.
    std::istringstream iss(command);
    std::string t;
    while (iss >> t) {
        tokens.push_back(t);
    }
    return tokens;
}

void App::run() {
    std::string command;
    while (true) {
        // Read an entire line from standard input
        std::getline(std::cin, command);
        // Convert the line into tokens
        std::vector<std::string> tokens = getToken(command);
        // Ignore empty input and return to the beginning of the loop
        if (tokens.empty()) {
            continue; 
        }
        // First token is the command name
        const std::string& name = tokens[0];
        ICommand* cmd = nullptr;
        // Find the command in the map
        // Unknown command, return to the beginning of the loop (ignore and wait for next input)
        if (mCommand.count(name) && cmd = mCommands.find(name)->second){
            // Prepare arguments vector: everything except the first token (the command name)
            tokens.pop_front();
            // Execute the command, letting the command itself validate the arguments
            cmd->execute(tokens);
        }
    }
}
