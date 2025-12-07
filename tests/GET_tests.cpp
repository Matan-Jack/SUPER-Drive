#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"
#include "../src/GetCommand.h"
#include "MockFileManager.h"
#include "MockOutput.h"

class GetCommandTests : public BaseCommandTests {};

/*
 * Test 1:
 * GET should print the content of an existing file.
 */
TEST_F(GetCommandTests, GetExistingFile_ReturnsContent) {
    MockFileManager mockFM;
    MockOutput mockOut;

    // Mock file creation
    mockFM.createFile("f1.txt", "hello world");

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1.txt");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nhello world");
}

/*
 * Test 2:
 * GET on a file that does NOT exist must print 404.
 */
TEST_F(GetCommandTests, GetNotExistingFile_Returns404) {
    MockFileManager mockFM;
    MockOutput mockOut;

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("ghostFile");

    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 * Test 3:
 * GET must return special characters exactly as stored.
 */
TEST_F(GetCommandTests, GetSpecialCharacters) {
    MockFileManager mockFM;
    MockOutput mockOut;

    mockFM.createFile("f1", "@@@###$$$ !!!");

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\n@@@###$$$ !!!");
}

/*
 * Test 4:
 * GET on a large file (stress test).
 */
TEST_F(GetCommandTests, GetLargeFile) {
    MockFileManager mockFM;
    MockOutput mockOut;

    std::string big(5000, 'x');
    mockFM.createFile("big", big);

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("big");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\n" + big);
}

/*
 * Test 5:
 * GET with an empty filename is a bad request.
 */
TEST_F(GetCommandTests, GetEmptyFileName_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test 6:
 * When no file was created, GET should always return 404.
 */
TEST_F(GetCommandTests, GetDirectoryCleanAtStart) {
    MockFileManager mockFM;
    MockOutput mockOut;

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("whatever");

    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 * Test 7:
 * GET must use the decompressor (DummyCompressor returns same string).
 */
TEST_F(GetCommandTests, GetUsesDecompressor) {
    MockFileManager mockFM;
    MockOutput mockOut;

    mockFM.createFile("f1", "compressedTEXTaaa   aaa");

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\ncompressedTEXTaaa   aaa");
}

/*
 * Test 8:
 * GET must distinguish between similar file names like file1 and file1new.
 */
TEST_F(GetCommandTests, GetSimilarFileNames) {
    MockFileManager mockFM;
    MockOutput mockOut;

    mockFM.createFile("file1", "CONTENT_A");
    mockFM.createFile("file1new", "CONTENT_B");

    GetCommand cmd(&comp, &mockOut, &mockFM);

    // Request "file1"
    cmd.execute("file1");
    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nCONTENT_A");

    // Clear for next check
    mockOut.clear();

    // Request "file1new"
    cmd.execute("file1new");
    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nCONTENT_B");
}

/*
 * Test 9:
 * GET with a filename starting with a space is a bad request.
 */
TEST_F(GetCommandTests, GetFileNameWithLeadingSpace_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;

    GetCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute(" file.txt");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}
