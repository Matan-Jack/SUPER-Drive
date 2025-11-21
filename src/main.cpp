#include <iostream>
#include <map>
#include <string>
// Include application and command classes
#include "App.h"
#include "AddCommand.h"
#include "GetCommand.h"
#include "SearchCommand.h"
#include "RLECompressor.h"

using namespace std;

int main() {

    // Create one compressor instance shared by all commands
    RLECompressor compressor;

    // Create command objects, each receiving the same compressor
    AddCommand* add = new AddCommand(compressor);
    GetCommand* get = new GetCommand(compressor);
    SearchCommand* search = new SearchCommand(compressor);

    // Create a map of command names to command objects(pointers)
    map<string, ICommand*> commands;
    commands["add"]= add;
    commands["get"]= get;
    commands["search"]= search;

    // Create the App object and pass the command map into it
    App app(commands);

    // Start the main input-processing loop
    app.run();

    return 0;
}
