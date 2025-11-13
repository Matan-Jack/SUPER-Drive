
#include "RLECompressor.h"
#include <string>

using namespace std; 

string RLECompressor::compress(const string& input) {
    // If the text is empty I Would like to return an empty string so that AddCommand function would know
    // not to do nothing and let the App wait to the next input (even that it's not the right amount of argument for AddCommand 
    // the app doesnt stop or throw exeption- but continue)
    if (input.empty()) {
        return "";
    }
    // The compress string we built
    string comp;
    char current = input[0];
    // A counter for how many identical chars are there in a sequence 
    int count = 1;
    for (size_t i = 1; i < input.size(); ++i) {
        // If the text in the place i is the same as current (the last char I was check) then the counter need to grow by 1
        if (input[i] == current) {
            ++count;
        // If the chars are different- I would finish the current sequence and put it in the compress text+ restart the counter and current
        } else {
            // Add the counter as a string to the text
            comp += to_string(count);
            comp += current;
            current = input[i];
            count = 1;
        }
    }
    // Add the last one 
    comp += to_string(count);
    comp += current;
    //return the compress text
    return comp;
}

string RLECompressor::decompress(const string& compressedText) {
    // The text I should get after decompress
    string text;
    size_t i = 0;
    // while I'm still in the range I want to continue and decompress the text.
    while (i < compressedText.size()) {
        // I want to generate the number at the compress text (the number appears as a char)
        int count = 0;
        // while I'm at the range and I see a char between '0' and '9' I want to move digit by digit and build the number.
        // (the reason I'm subtracting from compressedText[i] a '0' is because Because the ASCII value of compressedText[i]
        // subtracting to the ASCII value of '0' will give me the value of compressedText[i] itself as an integer.
        // The multiplication of count by 10 is intended to build a number that is not a single digit.
        while (i < compressedText.size() &&
               (compressedText[i] >= '0' && compressedText[i] <= '9')) {
            count = count * 10 + (compressedText[i] - '0');
            ++i;
        }
        // Now we made to a char that is'nt a digit- but we know that this character is repeated 'count' times.
        char ch = compressedText[i];
        ++i;
        // We add 'count' time the letter 'ch' to the text
        text.append(count, ch);
    }
    return text;
}
