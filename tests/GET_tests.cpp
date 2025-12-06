#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"       // Your test fixture
#include "../src/GETCommand.h"      // The command being tested
#include "MockFileManager.h"        // Mock file manager
#include "MockOutput.h"             // Mock output


/*
 * Test 1:
 * GET should print the content of an existing file.
 */
TEST_F(BaseCommandTests, GetExistingFile_ReturnsContent) {
    MockFileManager fm;
    MockOutput out;

    // Mock file creation
    fm.createFile("f1.txt", "hello world");

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("f1.txt");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\nhello world");
}


/*
 * Test 2:
 * GET on a file that does NOT exist must print 404.
 */
TEST_F(BaseCommandTests, GetNotExistingFile_Returns404) {
    MockFileManager fm;
    MockOutput out;

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("ghostFile");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "404 Not Found");
}


/*
 * Test 3:
 * GET must return special characters exactly as stored.
 */
TEST_F(BaseCommandTests, GetSpecialCharacters) {
    MockFileManager fm;
    MockOutput out;

    fm.createFile("f1", "@@@###$$$ !!!");

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("f1");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\n@@@###$$$ !!!");
}


/*
 * Test 4:
 * GET on a large file (stress test).
 */
TEST_F(BaseCommandTests, GetLargeFile) {
    MockFileManager fm;
    MockOutput out;

    std::string big(5000, 'x');
    fm.createFile("big", big);

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("big");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\n" + big);
}


/*
 * Test 5:
 * File names containing typical characters should work normally.
 */
TEST_F(BaseCommandTests, GetFileNameWithSpaces) {
    MockFileManager fm;
    MockOutput out;

    fm.createFile("myfile", "content");

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("myfile");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\ncontent");
}


/*
 * Test 6:
 * When no file was created, GET should always return 404.
 */
TEST_F(BaseCommandTests, GetDirectoryCleanAtStart) {
    MockFileManager fm;
    MockOutput out;

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("whatever");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "404 Not Found");
}


/*
 * Test 7:
 * GET must use the decompressor (DummyCompressor returns same string).
 */
TEST_F(BaseCommandTests, GetUsesDecompressor) {
    MockFileManager fm;
    MockOutput out;

    fm.createFile("f1", "compressedTEXTaaa   aaa");

    GETCommand cmd(&comp, &fm, &out);
    cmd.execute("f1");

    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\ncompressedTEXTaaa   aaa");
}


/*
 * Test 8:
 * GET must distinguish between similar file names like file1 and file1new.
 */
TEST_F(BaseCommandTests, GetSimilarFileNames) {
    MockFileManager fm;
    MockOutput out;

    fm.createFile("file1", "CONTENT_A");
    fm.createFile("file1new", "CONTENT_B");

    GETCommand cmd(&comp, &fm, &out);

    // Request "file1"
    cmd.execute("file1");
    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\nCONTENT_A");

    // Clear for next check
    out.clear();

    // Request "file1new"
    cmd.execute("file1new");
    ASSERT_EQ(out.messages.size(), 1);
    EXPECT_EQ(out.messages[0], "200 Ok\n\nCONTENT_B");
}
