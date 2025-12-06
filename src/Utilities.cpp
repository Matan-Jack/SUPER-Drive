#include "Utilities.h"
#include <sstream>
using namespace std;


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

string Utilities::cutFirstWord(string& str) {
    istringstream iss(str);
    string first;
    iss >> first;
    if (str.size() == first.size()) str.clear();
    else str.erase(0, first.size()+1);
    int spaces = 1, i = 0;
    return first;
}

