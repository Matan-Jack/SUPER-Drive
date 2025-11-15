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
std::vector<std::string> App::token(const std::string& command) const {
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
        std::vector<std::string> tokens = token(command);
        // Ignore empty input and return to the beginning of the loop
        if (tokens.empty()) {
            continue; 
        }
        // First token is the command name
        const std::string& name = tokens[0];
        // Find the command in the map
        auto it = m_commands.find(name);
        // Unknown command, return to the beginning of the loop (ignore and wait for next input)
        if (it == m_commands.end() || it->second == nullptr) {
            continue; 
        }
        ICommand* cmd = it->second;
        // Prepare arguments vector: everything except the first token (the command name)
        std::vector<std::string> args(tokens.begin() + 1, tokens.end());
        // Execute the command, letting the command itself validate the arguments
        cmd->execute(args);
    }
}
