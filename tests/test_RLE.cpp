#include <gtest/gtest.h>
#include "../src/RLECompressor.h"
#include <vector>

using namespace std;

/*
The list of RLE input-output tests
*/
vector<pair<string, string>> RLEchecks {
    {"AAAABBBCCDAA", "4A3B2C1D2A"},
    {"ABCD", "1A1B1C1D"},
    {"AABBCC", "2A2B2C"},
    {"AAABBAAC", "3A2B2A1C"}
};

TEST(RLECompressorTests, Compress) {
    RLECompressor c;
    
    // Check for all the list of strings
    for (auto [input, expected] : RLEchecks) {
        EXPECT_EQ(c.compress(input), expected);
    }
}

TEST(RLECompressorTests, Decompress) {
    RLECompressor c;

    // Check for all the list of strings    
    for (auto [expected, input] : RLEchecks) {
        EXPECT_EQ(c.decompress(input), expected);
    }
}

TEST(RLECompressorTests, Restore) {
    RLECompressor c;

    // Check if the compression can restore data
    string str = "AAABBAAC", compressedStr = c.compress(str);
    EXPECT_EQ(str, c.decompress(compressedStr));
}

TEST(RLECompressorTests, OneLetter) {
    RLECompressor c;

    // One letter Check
    string one = "w", many = "wwwwwwwwwwwwwww";
    EXPECT_EQ("1w", c.compress(one));
    EXPECT_EQ("15w", c.compress(many));
}