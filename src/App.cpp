#include "App.h" 
#include "Utilities.h"
#include <vector>
// std::transform
#include <algorithm> 
#include <cctype>
using namespace std;
App::App(const map<string, ICommand*>& commands,
         IInputDevice& input,
         IOutputDevice& output)
    : mCommands(commands),
      mInput(input),
      mOutput(output)
{
}
// change every string in to upper case (we going to use this of the command the user entered - so it will be insensetiv)
void App::toUpper(string& s) {
    transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c){
                       return static_cast<char>(toupper(c));
                   });
}

void App::run() {
    string command;
    // Read an entire line
    while (mInput.receive(command)) {
        // Convert the line into tokens
        vector<string> tokens = Utilities::getToken(command);
        // Ignore empty input and return to the beginning of the loop
        if (tokens.empty()) {
            continue; 
        }
        // First token is the command name
        string& name = tokens[0];
        toUpper(name);
        auto it = mCommands.find(name);
        // Unknown command, return 400 Bad Request and continue
        if (it == mCommands.end()) {
            mOutput.send("400 Bad Request");
            continue;
        }
        ICommand* cmd = it->second;
        // Prepare arguments string: everything except the first token (the command name)
        string params = Utilities::removeLeading(command, name);
        // Execute the command, letting the command itself validate the arguments
        cmd->execute(params);
    }
}
