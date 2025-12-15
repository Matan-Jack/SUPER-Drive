#include <gtest/gtest.h>

#include "BaseCommandTests.h"
#include "../src/PatchCommand.h"
#include "MockFileManager.h"
#include "MockOutput.h"

class PatchCommandTests : public BaseCommandTests {};

/*
 Test 1: Patch (rename) existing file- 204 No Content
 Format: "oldName newName"
 */
TEST_F(PatchCommandTests, PatchRenameExistingFile_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1 f2");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("f1"));
    EXPECT_TRUE(mockFM.fileExist("f2"));
    EXPECT_EQ(mockFM.readFile("f2"), "hello");
}

/*
 Test 2: Patch non-existing file - 404 Not Found
 */
TEST_F(PatchCommandTests, PatchRenameNonExistingFile_Returns404) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("ghost newName");
    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 Test 3: Empty params - 400 Bad Request
 */
TEST_F(PatchCommandTests, PatchEmptyParams_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 Test 4: Only one token (missing new name) - 400 Bad Request
 */
TEST_F(PatchCommandTests, PatchMissingNewName_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("f1");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * Test: Old name == New name - 204 No Content (no-op is allowed)
 */
TEST_F(PatchCommandTests, PatchSameOldAndNewName_NoOp_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("same", "data");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("same same");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_TRUE(mockFM.fileExist("same"));
    EXPECT_EQ(mockFM.readFile("same"), "data");
}

/*
 Test 6: New name already exists - 400 Bad Request (conflict)
 */
TEST_F(PatchCommandTests, PatchRenameToExistingName_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("a", "A");
    mockFM.createFile("b", "B");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("a b");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
    EXPECT_TRUE(mockFM.fileExist("a"));
    EXPECT_TRUE(mockFM.fileExist("b"));
    EXPECT_EQ(mockFM.readFile("a"), "A");
    EXPECT_EQ(mockFM.readFile("b"), "B");
}

/*
 Test 7: Name with spaces - 400 Bad Request (consistent with the Delete tests)
 */
TEST_F(PatchCommandTests, PatchNameWithSpaces_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("file1", "X");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("file1 my file");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
    EXPECT_TRUE(mockFM.fileExist("file1"));
}

/*
 Test 8: Special characters in names should be allowed
 */
TEST_F(PatchCommandTests, PatchRenameSpecialChars_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("@file!", "X");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("@file! #new$");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("@file!"));
    EXPECT_TRUE(mockFM.fileExist("#new$"));
    EXPECT_EQ(mockFM.readFile("#new$"), "X");
}

/*
 Test 9: Rename should not affect similarly named files
 */
TEST_F(PatchCommandTests, PatchRenameSimilarNames_DoesNotAffectOthers) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("file1", "A");
    mockFM.createFile("file1new", "B");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("file1 file2");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("file1"));
    EXPECT_TRUE(mockFM.fileExist("file2"));
    EXPECT_TRUE(mockFM.fileExist("file1new"));
    EXPECT_EQ(mockFM.readFile("file1new"), "B");
}
