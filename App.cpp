#include "App.h"
// For std::istringstream
#include <sstream>  
// For std::getline, std::cin
#include <iostream>  
using namespace std;
App::App(const map<string, ICommand*>& commands)
    : m_commands(commands)
{
}

// Split a string into whitespace separated tokens
vector<string> App::getToken(const string& command) const {
    vector<string> tokens;
    //Creates a stream from the string- allows me to read it word by word as if it were regular input.
    istringstream iss(command);
    string t;
    while (iss >> t) {
        tokens.push_back(t);
    }
    return tokens;
}

void App::run() {
    string command;
    while (true) {
        // Read an entire line from standard input
        getline(cin, command);
        // Convert the line into tokens
        vector<string> tokens = getToken(command);
        // Ignore empty input and return to the beginning of the loop
        if (tokens.empty()) {
            continue; 
        }
        // First token is the command name
        const string& name = tokens[0];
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
