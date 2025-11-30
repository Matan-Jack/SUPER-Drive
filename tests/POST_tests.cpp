#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"       
#include "../src/POSTCommand.h"     
#include "MockFileManager.h"        
#include "MockOutput.h"             


/*
 * Test 1:
 * Valid POST command that creates a new file with simple content.
 */
TEST_F(BaseCommandTests, PostCreatesNewFile) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("f1 hi");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");

    EXPECT_TRUE(fm.fileExist("f1"));
    EXPECT_EQ(fm.readFile("f1"), "hi");
}


/*
 * Test 2:
 * POST with multi-word content.
 */
TEST_F(BaseCommandTests, PostMultiWordContent) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("story once upon a time");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("story"), "once upon a time");
}


/*
 * Test 3:
 * POST with special characters.
 */
TEST_F(BaseCommandTests, PostSpecialCharacters) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("weird @#$%^&*()_+=-[]{}");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("weird"), "@#$%^&*()_+=-[]{}");
}


/*
 * Test 4:
 * POST with multiple consecutive spaces preserved in content.
 */
TEST_F(BaseCommandTests, PostWithExtraSpaces) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("f1       hello   there");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("f1"), "      hello   there");
}


/*
 * Test 5:
 * Content containing a single space.
 */
TEST_F(BaseCommandTests, PostContentSingleSpace) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("f1  "); // content = " "

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("f1"), " ");
}


/*
 * Test 6:
 * Content containing multiple spaces.
 */
TEST_F(BaseCommandTests, PostContentManySpaces) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("f1         ");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("f1"), "        ");
}


/*
 * Test 7:
 * Input with only spaces is invalid.
 */
TEST_F(BaseCommandTests, PostOnlySpaces) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("     ");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "400 Bad Request");
}


/*
 * Test 8:
 * File name starting with a space is invalid.
 */
TEST_F(BaseCommandTests, FileNameStartsWithSpace) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute(" f1 hi");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "400 Bad Request");
}


/*
 * Test 9:
 * Missing content is invalid.
 */
TEST_F(BaseCommandTests, PostMissingContent) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("f1");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "400 Bad Request");
}


/*
 * Test 10:
 * Empty command string is invalid.
 */
TEST_F(BaseCommandTests, PostEmptyCommand) {
    MockFileManager fm;
    MockOutput out;
    POSTCommand cmd(&comp, &fm, &out);

    cmd.execute("");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "400 Bad Request");
}


/*
 * Test 11:
 * File already exists → should respond with 404.
 */
TEST_F(BaseCommandTests, PostFileAlreadyExists) {
    MockFileManager fm;
    MockOutput out;

    fm.createFile("f1", "old");

    POSTCommand cmd(&comp, &fm, &out);
    cmd.execute("f1 new content");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "404 Not Found");
}


/*
 * Test 12:
 * Minimal valid content ("a").
 */
TEST_F(BaseCommandTests, PostSingleCharContent) {
    MockFileManager fm;
    MockOutput out;

    POSTCommand cmd(&comp, &fm, &out);
    cmd.execute("f1 a");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("f1"), "a");
}


/*
 * Test 13:
 * Large 2000-character content should be stored successfully.
 */
TEST_F(BaseCommandTests, PostLargeContent) {
    MockFileManager fm;
    MockOutput out;

    POSTCommand cmd(&comp, &fm, &out);

    std::string big(2000, 'x');
    std::string cmdStr = "file " + big;

    cmd.execute(cmdStr);

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "201 Created");
    EXPECT_EQ(fm.readFile("file"), big);
}
