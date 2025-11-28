#include <gtest/gtest.h>
#include <fstream>
#include <filesystem>
#include <string>

#include "BaseCommandTests.h"       // Your fixture
#include "../src/POSTCommand.h"     // Your command class
#include "../src/ICompressor.h"

using namespace std;

//
// Helper: reads the content of a file easily
//
static string readFile(const string& path) {
    ifstream in(path);
    string content((istreambuf_iterator<char>(in)),
                    istreambuf_iterator<char>());
    return content;
}

//
// ---------- TESTS ----------
//

/*
 * 1. Valid POST with simple content
 */
TEST_F(BaseCommandTests, PostCreatesNewFile) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST f1 hi");

    EXPECT_EQ(res, "201 Created");
    EXPECT_TRUE(filesystem::exists(dirPath + "/f1"));
    EXPECT_EQ(readFile(dirPath + "/f1"), "hi");
}

/*
 * 2. Mixed-case command
 */
TEST_F(BaseCommandTests, PostMixedCase) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("pOsT fileX abc");

    EXPECT_EQ(res, "201 Created");
    EXPECT_TRUE(filesystem::exists(dirPath + "/fileX"));
    EXPECT_EQ(readFile(dirPath + "/fileX"), "abc");
}

/*
 * 3. POST with multiple words in content
 */
TEST_F(BaseCommandTests, PostMultiWordContent) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST story once upon a time");

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/story"), "once upon a time");
}

/*
 * 4. POST with special characters
 */
TEST_F(BaseCommandTests, PostSpecialCharacters) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST weird @#$%^&*()_+=-[]{}");

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/weird"), "@#$%^&*()_+=-[]{}");
}

/*
 * 5. POST with multiple spaces
 */
TEST_F(BaseCommandTests, PostWithExtraSpaces) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST     f1       hello   there");

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/f1"), "hello   there");
}

/*
 * 6. POST with content consisting only of spaces (" ")
 */
TEST_F(BaseCommandTests, PostContentSingleSpace) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST f1  "); // content = " "

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/f1"), " ");
}

/*
 * 7. POST with multiple spaces as content
 */
TEST_F(BaseCommandTests, PostContentManySpaces) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST f1         "); // content = "        "

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/f1"), "        ");
}

/*
 * 8. Missing filename -> 400
 */
TEST_F(BaseCommandTests, PostMissingFilename) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 9. POST with only spaces
 */
TEST_F(BaseCommandTests, PostOnlySpaces) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST     ");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 10. Missing content -> 400
 */
TEST_F(BaseCommandTests, PostMissingContent) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST f1");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 11. POST with no arguments at all
 */
TEST_F(BaseCommandTests, PostEmptyCommand) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 12. POST file that already exists -> 400
 */
TEST_F(BaseCommandTests, PostFileAlreadyExists) {
    // create file first
    ofstream(dirPath + "/f1") << "old";

    POSTCommand cmd(comp, dirPath);
    string res = cmd.execute("POST f1 new content");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 13. Spaces before filename (invalid)
 */
TEST_F(BaseCommandTests, PostSpacesBeforeFilename) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST     ");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 14. Minimum valid content ("a")
 */
TEST_F(BaseCommandTests, PostSingleCharContent) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("POST f1 a");

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/f1"), "a");
}

/*
 * 15. Post huge content (sanity)
 */
TEST_F(BaseCommandTests, PostLargeContent) {
    POSTCommand cmd(comp, dirPath);

    string big = string(2000, 'x');  // 2000 chars
    string cmdStr = "POST file " + big;

    string res = cmd.execute(cmdStr);

    EXPECT_EQ(res, "201 Created");
    EXPECT_EQ(readFile(dirPath + "/file"), big);
}
