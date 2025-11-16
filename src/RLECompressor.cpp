#include "RLECompressor.h"
using namespace std; 

string RLECompressor::compress(const string& input) {
    // The compress string we built
    string comp = "";
    int i = 0;
    int n = input.size();
    while (i < n) {
        // A counter for how many identical chars are there in a sequence 
        int count = 1;
        char curr = input[i];
        // While the text in the place i+1 is the same as curr (the last char I was check) then the counter need to grow by 1
        while(i < n-1 && count < 128 && curr == input[i+1]) {
            count++;
            i++;
        }
        i++;
        // Add the counter value as a char to the text
        comp += (char) count;
        comp += curr;
    }
    //return the compress text
    return comp;
}


string RLECompressor::decompress(const string& compressedText) {
    // The text I should get after decompress
    string text = "";
    int n = compressedText.size();
    for (int i = 0; i < n-1; i+=2) {
        // Check every duo size and charecter. when i is the size and i+1 is the charecter
        int count = (int) compressedText[i];
        char curr = compressedText[i+1];
        // Construct the string that created from both size and charecter
        text += string(count, curr);
    }
    return text;
}
