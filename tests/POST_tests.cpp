#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"
#include "../src/AddCommand.h"
#include "MockFileManager.h"
#include "MockOutput.h"

class PostCommandTests : public BaseCommandTests {};

/*
 * Test 1:
 * Valid POST command that creates a new file with simple content.
 */
TEST_F(PostCommandTests, PostCreatesNewFile) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("f1 hi");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");

    EXPECT_TRUE(mockFM.fileExist("f1"));
    EXPECT_EQ(mockFM.readFile("f1"), "hi");
}

/*
 * Test 2:
 * POST with multi-word content.
 */
TEST_F(PostCommandTests, PostMultiWordContent) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("story once upon a time");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("story"), "once upon a time");
}

/*
 * Test 3:
 * POST with special characters.
 */
TEST_F(PostCommandTests, PostSpecialCharacters) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("weird @#$%^&*()_+=-[]{}");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("weird"), "@#$%^&*()_+=-[]{}");
}

/*
 * Test 4:
 * POST with multiple consecutive spaces preserved in content.
 */
TEST_F(PostCommandTests, PostWithExtraSpaces) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("f1       hello   there");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("f1"), "      hello   there");
}

/*
 * Test 5:
 * Content containing a single space.
 */
TEST_F(PostCommandTests, PostContentSingleSpace) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("f1  "); // content = " "

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("f1"), " ");
}

/*
 * Test 6:
 * Content containing multiple spaces.
 */
TEST_F(PostCommandTests, PostContentManySpaces) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("f1         ");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("f1"), "        ");
}

/*
 * Test 7:
 * Input with only spaces is invalid.
 */
TEST_F(PostCommandTests, PostOnlySpaces) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("     ");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 8:
 * File name starting with a space is invalid.
 */
TEST_F(PostCommandTests, FileNameStartsWithSpace) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute(" f1 hi");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 9:
 * Missing content is invalid.
 */
TEST_F(PostCommandTests, PostMissingContent) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("f1");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 10:
 * Empty command string is invalid.
 */
TEST_F(PostCommandTests, PostEmptyCommand) {
    MockFileManager mockFM;
    MockOutput mockOut;
    AddCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 11:
 * File already exists → should respond with 404 Not Found.
 */
TEST_F(PostCommandTests, PostFileAlreadyExists) {
    MockFileManager mockFM;
    MockOutput mockOut;

    mockFM.createFile("f1", "old");

    AddCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1 new content");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 12:
 * Minimal valid content ("a").
 */
TEST_F(PostCommandTests, PostSingleCharContent) {
    MockFileManager mockFM;
    MockOutput mockOut;

    AddCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1 a");

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("f1"), "a");
}

/*
 * Test 13:
 * Large 2000-character content should be stored successfully.
 */
TEST_F(PostCommandTests, PostLargeContent) {
    MockFileManager mockFM;
    MockOutput mockOut;

    AddCommand cmd(&comp, &mockOut, &mockFM);

    std::string big(2000, 'x');
    std::string cmdStr = "file " + big;

    cmd.execute(cmdStr);

    EXPECT_EQ(mockOut.getLastMessage(), "201 Created");
    EXPECT_EQ(mockFM.readFile("file"), big);
}
