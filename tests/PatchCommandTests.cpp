#include <gtest/gtest.h>

#include "BaseCommandTests.h"
#include "../src/PatchCommand.h"
#include "MockFileManager.h"
#include "MockOutput.h"

class PatchCommandTests : public BaseCommandTests {};

//-name

/*
 Test 1: Rename existing file - 204 No Content
 */
TEST_F(PatchCommandTests, PatchName_RenameExisting_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name f1 f2");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("f1"));
    EXPECT_TRUE(mockFM.fileExist("f2"));
    EXPECT_EQ(mockFM.readFile("f2"), "hello");
}

/*
 Test 2: Rename non-existing file - 404 Not Found
 */
TEST_F(PatchCommandTests, PatchName_RenameNonExisting_Returns404) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name ghost newName");
    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 Test 3: Rename with missing args - 400 Bad Request
 */
TEST_F(PatchCommandTests, PatchName_MissingArgs_Returns400) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
    mockOut.clear();
    cmd.execute("-name f1");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 Test 4: Rename target already exists - 400 Bad Request
 (We keep 400 to match your existing command test style)
 */
TEST_F(PatchCommandTests, PatchName_TargetAlreadyExists_Returns400) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("a", "A");
    mockFM.createFile("b", "B");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name a b");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
    EXPECT_TRUE(mockFM.fileExist("a"));
    EXPECT_TRUE(mockFM.fileExist("b"));
    EXPECT_EQ(mockFM.readFile("a"), "A");
    EXPECT_EQ(mockFM.readFile("b"), "B");
}

/*
 Test 5: Rename same- 204 No Content
 */
TEST_F(PatchCommandTests, PatchName_SameOldAndNew_NoOp_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("same", "data");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name same same");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_TRUE(mockFM.fileExist("same"));
    EXPECT_EQ(mockFM.readFile("same"), "data");
}

/*
 test 6: Rename should not affect similar names (file1 != file1new)
 */
TEST_F(PatchCommandTests, PatchName_SimilarNames_DoesNotAffectOthers) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("file1", "A");
    mockFM.createFile("file1new", "B");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name file1 file2");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("file1"));
    EXPECT_TRUE(mockFM.fileExist("file2"));
    EXPECT_TRUE(mockFM.fileExist("file1new"));
    EXPECT_EQ(mockFM.readFile("file1new"), "B");
}

/*
 Test 7: Rename allows special characters in names
 */
TEST_F(PatchCommandTests, PatchName_SpecialChars_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("@file!", "X");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-name @file! #new$");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_FALSE(mockFM.fileExist("@file!"));
    EXPECT_TRUE(mockFM.fileExist("#new$"));
    EXPECT_EQ(mockFM.readFile("#new$"), "X");
}


 // -content
 // IMPORTANT: new_content must be appended EXACTLY as user typed, including spaces (no auto space and no trimming).

/*
 Test 8: Append to existing file (no extra space inserted)
 "hello" + "world" => "helloworld"
 */
TEST_F(PatchCommandTests, PatchContent_Append_NoSpaceInserted_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content f1 world");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_EQ(mockFM.readFile("f1"), "helloworld");
}

/*
 Test 9: Append with leading space preserved (user typed a space)
 "hello" + " world" => "hello world"
 the user creates this by typing TWO spaces after filename
 */
TEST_F(PatchCommandTests, PatchContent_Append_LeadingSpacePreserved_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content f1  world"); // two spaces after f1
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_EQ(mockFM.readFile("f1"), "hello world");
}

/*
 Test 10: Append multi-word content preserved exactly
 */
TEST_F(PatchCommandTests, PatchContent_Append_MultiWord_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("story", "once");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content story upon a time");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_EQ(mockFM.readFile("story"), "onceupon a time");
}

/*
 Test 11: Append preserves multiple consecutive spaces exactly
 */
TEST_F(PatchCommandTests, PatchContent_Append_ExtraSpacesPreserved_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "X");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content f1    hi   there"); // multiple spaces after f1 and between words
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_EQ(mockFM.readFile("f1"), "X   hi   there");
}

/*
 Test 12: Append special characters preserved
 */
TEST_F(PatchCommandTests, PatchContent_Append_SpecialChars_Returns204) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("weird", "@@");
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content weird ###$$$!!!");
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    EXPECT_EQ(mockFM.readFile("weird"), "@@###$$$!!!");
}

/*
 Test 13: Append to non existing file - 404 Not Found
 */
TEST_F(PatchCommandTests, PatchContent_Append_NonExisting_Returns404) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content ghost hi");
    EXPECT_EQ(mockOut.getLastMessage(), "404 Not Found");
}

/*
 Test 14: -content missing args - 400 Bad Request
 (no file, or no content)
 */
TEST_F(PatchCommandTests, PatchContent_MissingArgs_Returns400) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-content");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
    mockOut.clear();
    cmd.execute("-content f1");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}


// general 

/*
 Test 15: Unknown flag - 400 Bad Request
 */
TEST_F(PatchCommandTests, PatchUnknownFlag_Returns400) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("-perm f1 777");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 Test 16: Empty params - 400 Bad Request
 */
TEST_F(PatchCommandTests, PatchEmptyParams_Returns400) {
    MockFileManager mockFM;
    MockOutput mockOut;
    PatchCommand cmd(&comp, &mockOut, &mockFM);
    cmd.execute("");
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}
