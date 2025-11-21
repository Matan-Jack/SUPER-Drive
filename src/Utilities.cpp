#include "Utilities.h"
// For std::istringstream
#include <sstream> 
using namespace std;

string Utilities::join(const vector<string>& vec) {
    string result;
    for (size_t i = 0; i < vec.size(); i++) {
        result += vec[i];
        if (i + 1 < vec.size()) {
            result += " ";
        }
    }

    return result;
}

// Split a string into whitespace separated tokens
vector<string> Utilities::getToken(const string& command){
    vector<string> tokens;
    //Creates a stream from the string- allows me to read it word by word as if it were regular input.
    istringstream iss(command);
    string t;
    while (iss >> t) {
        tokens.push_back(t);
    }
    return tokens;
}

string Utilities::removeLeading(const string& command, const string& name) {
    string result = command;
    // Remove the name from the beginning of the string.
    result.erase(0, name.length());
    // Remove exactly one space after the command name, if it exists.
    if (!result.empty() && result[0] == ' ') {
        result.erase(0, 1);
    }
    return result;
}

