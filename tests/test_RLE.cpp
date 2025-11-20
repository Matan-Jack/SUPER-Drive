#include <gtest/gtest.h>
#include "../src/RLECompressor.h"

using namespace std;

class RLECompressorTests : public ::testing::Test {
protected:
    RLECompressor c;

    static string s(initializer_list<unsigned char> bytes) {
        return string(reinterpret_cast<const char*>(bytes.begin()), bytes.size());
    }

    vector<pair<string, string>> RLEchecks = {
        {"A", s({1, 'A'})},
        {"AAAAA", s({5, 'A'})},
        {"AAABBBCC", s({3, 'A', 3, 'B', 2, 'C'})},
        {"ABCDEFG", s({
            1,'A',1,'B',1,'C',1,'D',
            1,'E',1,'F',1,'G'
        })},
        {"AAAAAAAAAAAAAAA", s({15, 'A'})},
        {string(128,'A'), s({127,'A',1,'A'})},
        {"AABBAABBAABB",
            s({2,'A',2,'B',2,'A',2,'B',2,'A',2,'B'})},
        {string(127,'A') + string(127,'B') + "C",
            s({127,'A',127,'B',1,'C'})},
        {"ABABABABABAB",
            s({
                1,'A',1,'B',1,'A',1,'B',1,'A',1,'B',
                1,'A',1,'B',1,'A',1,'B',1,'A',1,'B'
            })},
        {"AA B CCC    DDD",
            s({
                2, 'A', 1, ' ', 1, 'B', 1, ' ', 
                3, 'C', 4, ' ', 3, 'D'
            })}
    };
};

/*---------------------------------------------------
    Tests
----------------------------------------------------*/
TEST_F(RLECompressorTests, Compress) {
    for (auto& [input, expected] : RLEchecks) {
        EXPECT_EQ(c.compress(input), expected);
    }
}

TEST_F(RLECompressorTests, Decompress) {
    for (auto& [expected, input] : RLEchecks) {
        EXPECT_EQ(c.decompress(input), expected);
    }
}

TEST_F(RLECompressorTests, Restore) {
    string str = "AAABBAAC";
    EXPECT_EQ(str, c.decompress(c.compress(str)));
}

TEST_F(RLECompressorTests, EmptyString) {
    EXPECT_EQ("", c.compress(""));
}
