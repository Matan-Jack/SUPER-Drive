#include <gtest/gtest.h>
#include "../src/RLECompressor.h"
#include <vector>

using namespace std;

RLECompressor c;

/*
    static function to generate strings with values
*/
static std::string s(std::initializer_list<unsigned char> bytes) {
    return std::string(reinterpret_cast<const char*>(bytes.begin()), bytes.size());
}

/*
The list of RLE input-output tests
*/
vector<pair<string, string>> RLEchecks {
    {"A", s({1, 'A'})},
    {"AAAAA", s({5, 'A'})},

    {"AAABBBCC", s({3, 'A', 3, 'B', 2, 'C'})},

    {"ABCDEFG", s({
        1,'A', 1,'B', 1,'C', 1,'D',
        1,'E', 1,'F', 1,'G'
    })},

    {"AAAAAAAAAAAAAAA", s({15, 'A'})},  // 15 = 0x0F

    // 128 A's → fits in a single run now (max = 128)
    {std::string(128, 'A'), s({127, 'A', 1, 'A'})},

    {"AABBAABBAABB",
        s({2,'A',2,'B',2,'A',2,'B',2,'A',2,'B'})},

    // 127 A + 127 B + 'C' (all within limit)
    {std::string(127,'A') + std::string(127,'B') + "C",
        s({127,'A',127,'B',1,'C'})},

    // Alternating pattern
    {"ABABABABABAB",
        s({
            1,'A',1,'B',1,'A',1,'B',1,'A',1,'B',
            1,'A',1,'B',1,'A',1,'B',1,'A',1,'B'
        })}
};


TEST(RLECompressorTests, Compress) {
    
    // Check for all the list of strings
    for (auto [input, expected] : RLEchecks) {
        EXPECT_EQ(c.compress(input), expected);
    }
}

TEST(RLECompressorTests, Decompress) {

    // Check for all the list of strings
    for (auto [expected, input] : RLEchecks) {
        EXPECT_EQ(c.decompress(input), expected);
    }
}

TEST(RLECompressorTests, Restore) {

    // Check if the compression can restore data
    string str = "AAABBAAC", compressedStr = c.compress(str);
    EXPECT_EQ(str, c.decompress(compressedStr));
}

TEST(RLECompressorTests, EmptyString) {
    // Check compression of empty string
    string empty = "";
    EXPECT_EQ(empty, c.compress(empty));
}