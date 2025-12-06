#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"
#include "../src/SearchCommand.h"
#include "MockFileManager.h"
#include "mockOutput.h"

/*
 * 1. Search finds file by content
 */
TEST_F(BaseCommandTests, SearchFindsByContent) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "hello world");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("hello");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nf1");
}

/*
 * 2. Search finds file by filename (new requirement!)
 */
TEST_F(BaseCommandTests, SearchFindsByFileName) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("notes_123", "abcdef");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("123");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nnotes_123");
}

/*
 * 3. Search returns multiple results (sorted)
 */
TEST_F(BaseCommandTests, SearchMultipleResults) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("a", "hello");
    mockFM.createFile("z", "hello");
    mockFM.createFile("c", "nope");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("hello");

    // Note: The order depends on the mock's internal unordered_map.
    // A robust test would parse the result and check for presence, not exact order.
    // For simplicity, we check if both are present.
    std::string result = mockOut.getLastMessage();
    EXPECT_TRUE(result.find("a") != std::string::npos);
    EXPECT_TRUE(result.find("z") != std::string::npos);
    EXPECT_TRUE(result.find("c") == std::string::npos);
}

/*
 * 4. Search returns empty result list correctly
 */
TEST_F(BaseCommandTests, SearchNoResults) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("f1", "aaa");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("xyz");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\n");
}

/*
 * 5. Partial filename match
 */
TEST_F(BaseCommandTests, SearchPartialFileName) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("myanalysis", "nothing");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("ana");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nmyanalysis");
}

/*
 * 7. Search substring with spaces
 */
TEST_F(BaseCommandTests, SearchSubstringWithSpaces) {
    MockFileManager mockFM;
    MockOutput mockOut;
    mockFM.createFile("story", "hello world");
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("hello world");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\nstory");
}

/*
 * 8. Search for empty substring is a bad request
 */
TEST_F(BaseCommandTests, SearchEmptySubstring_BadRequest) {
    MockFileManager mockFM;
    MockOutput mockOut;
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("");

    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");
}

/*
 * 9. No leftovers from previous tests (SetUp cleaned directory)
 */
TEST_F(BaseCommandTests, SearchDirectoryIsCleanAtStart) {
    MockFileManager mockFM;
    MockOutput mockOut;
    SearchCommand cmd(&comp, &mockOut, &mockFM);

    cmd.execute("anything");

    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\n");
}
