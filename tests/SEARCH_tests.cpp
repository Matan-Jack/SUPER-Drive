#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <string>

#include "BaseCommandTests.h"
#include "../src/SEARCHCommand.h"

using namespace std;

// Helper: writes file content
static void writeFile(const string& path, const string& content) {
    ofstream out(path);
    out << content;
}

/*
 * 1. Search finds file by content
 */
TEST_F(BaseCommandTests, SearchFindsByContent) {
    writeFile(dirPath + "/f1", "hello world");
    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("hello");

    EXPECT_EQ(res, "200 Ok\n\nf1\n");
}

/*
 * 2. Search finds file by filename (new requirement!)
 */
TEST_F(BaseCommandTests, SearchFindsByFileName) {
    writeFile(dirPath + "/notes_123", "abcdef");
    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("123");

    EXPECT_EQ(res, "200 Ok\n\nnotes_123\n");
}

/*
 * 3. Search returns multiple results (sorted)
 */
TEST_F(BaseCommandTests, SearchMultipleResults) {
    writeFile(dirPath + "/a", "hello");
    writeFile(dirPath + "/z", "hello");
    writeFile(dirPath + "/c", "nope");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("hello");

    EXPECT_EQ(res, "200 Ok\n\na z\n");
}

/*
 * 4. Search returns empty result list correctly
 */
TEST_F(BaseCommandTests, SearchNoResults) {
    writeFile(dirPath + "/f1", "aaa");
    writeFile(dirPath + "/f2", "bbb");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("xyz");

    EXPECT_EQ(res, "404 Not Found\n");
    EXPECT_EQ(res, "200 Ok\n\n");

}

/*
 * 5. Partial filename match
 */
TEST_F(BaseCommandTests, SearchPartialFileName) {
    writeFile(dirPath + "/myanalysis", "nothing");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("ana");

    EXPECT_EQ(res, "200 Ok\n\nmyanalysis\n");
}

/*
 * 6. Search inside special characters
 */
TEST_F(BaseCommandTests, SearchSpecialCharacters) {
    writeFile(dirPath + "/file1", "@#@# hello");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("@#");

    EXPECT_EQ(res, "200 Ok\n\nfile1\n");
}

/*
 * 7. Search substring with spaces
 */
TEST_F(BaseCommandTests, SearchSubstringWithSpaces) {
    writeFile(dirPath + "/story", "hello world");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("hello world");

    EXPECT_EQ(res, "200 Ok\n\nstory\n");
}

/*
 * 8. Search for empty substring 
 */
TEST_F(BaseCommandTests, SearchEmptySubstringMatchesAll) {
    writeFile(dirPath + "/f1", "aaa");
    writeFile(dirPath + "/f2", "bbb");

    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("");

    EXPECT_EQ(res, "400 Bad Request\n");
}

/*
 * 9. No leftovers from previous tests (SetUp cleaned directory)
 */
TEST_F(BaseCommandTests, SearchDirectoryIsCleanAtStart) {
    SEARCHCommand cmd(comp, dirPath);

    string res = cmd.execute("anything");

    EXPECT_EQ(res, "200 Ok\n\n");
}



/*
 * 10. Search substring space
 */
TEST_F(BaseCommandTests, SearchSubstringWithSpaces) {
    writeFile(dirPath + "/story", "hello    again");

    SEARCHCommand cmd(comp, dirPath);
    string res = cmd.execute(" ");

    EXPECT_EQ(res, "200 Ok\n\nstory\n");
}

/*
 * 11. Case-sensitive search: should NOT match
 */
TEST_F(BaseCommandTests, SearchCaseSensitive_NoMatch) {
    writeFile(dirPath + "/f1", "Hello");

    SEARCHCommand cmd(comp, dirPath);
    string res = cmd.execute("hello"); // lowercase

    EXPECT_EQ(res, "200 Ok\n\n");
    EXPECT_EQ(res, "404 Not Found\n");

}
