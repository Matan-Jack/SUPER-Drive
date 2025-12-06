#include <gtest/gtest.h>

#include "BaseCommandTests.h"
#include "../src/DeleteCommand.h"
#include "MockFileManager.h"
#include "mockOutput.h"

class DeleteCommandTests : public BaseCommandTests {};

/*
 * 1. Delete existing file → 204 No Content
 */
TEST_F(DeleteCommandTests, DeleteExistingFile_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello");

    DeleteCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1");

    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("f1"));
}

/*
 * 2. Delete non-existing file → 404 Not Found
 */
TEST_F(DeleteCommandTests, DeleteNonExistingFile_Returns404) {
    MockFileManager mockFM;
    MockOutput mockOut;
    DeleteCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("ghost");

    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 * 3. empty file name → 400 Bad Request
 */
TEST_F(DeleteCommandTests, DeleteEmptyFileName_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    DeleteCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * 4. Filename with spaces -> 400 Bad Request
 */
TEST_F(DeleteCommandTests, DeleteFileNameWithSpaces_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    DeleteCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("my file");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * 5. Delete file with special characters
 */
TEST_F(DeleteCommandTests, DeleteFileWithSpecialChars) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("@file!", "@@");

    DeleteCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("@file!");

    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("@file!"));
}

/*
 * 6. Delete file1 should NOT delete file1new
 */
TEST_F(DeleteCommandTests, DeleteSimilarFileNames) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("file1", "A");
    mockFM.createFile("file1new", "B");

    DeleteCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("file1");

    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("file1"));
    EXPECT_TRUE(mockFM.fileExist("file1new"));
}

/*
 * 7. Delete twice → second time returns 404, if you delete the same file twice, the second time
 * should not work 
 */
TEST_F(DeleteCommandTests, DeleteTwice) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("temp", "text");

    DeleteCommand cmd(&comp, &mockOut, &mockFM);

    // First delete
    cmd.execute("temp");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("temp"));

    // Second delete
    cmd.execute("temp");
    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}
