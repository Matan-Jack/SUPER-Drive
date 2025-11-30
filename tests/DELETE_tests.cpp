#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>

#include "BaseCommandTests.h"
#include "../src/DELETECommand.h"

using namespace std;
namespace fs = std::filesystem;

// Helper: write file
static void writeFile(const string& path, const string& content) {
    ofstream out(path);
    out << content;
}

/*
 * 1. Delete existing file → 204 No Content
 */
TEST_F(BaseCommandTests, DeleteExistingFile_Returns204) {
    writeFile(dirPath + "/f1", "hello");

    DELETECommand cmd(comp, dirPath);
    string res = cmd.execute("f1");

    EXPECT_EQ(res, "204 No Content");
    EXPECT_FALSE(fs::exists(dirPath + "/f1"));
}

/*
 * 2. Delete non-existing file → 404 Not Found
 */
TEST_F(BaseCommandTests, DeleteNonExistingFile_Returns404) {
    DELETECommand cmd(comp, dirPath);

    string res = cmd.execute("ghost");

    EXPECT_EQ(res, "404 Not Found");
}

/*
 * 3. empty file name → 400 Bad Request
 */
TEST_F(BaseCommandTests, DeleteEmptyFileName_BadRequest) {
    DELETECommand cmd(comp, dirPath);

    // delete with empty string = missing argument
    string res = cmd.execute("");

    EXPECT_EQ(res, "400 Bad Request");
}

/*
 * 4. Delete large file
 */
TEST_F(BaseCommandTests, DeleteLargeFile) {
    string big(5000, 'x');
    writeFile(dirPath + "/big", big);

    DELETECommand cmd(comp, dirPath);
    string res = cmd.execute("big");

    EXPECT_EQ(res, "204 No Content");
    EXPECT_FALSE(fs::exists(dirPath + "/big"));
}


/*
 * 5. Delete file with special characters
 */
TEST_F(BaseCommandTests, DeleteFileWithSpecialChars) {
    writeFile(dirPath + "/@file!", "@@");

    DELETECommand cmd(comp, dirPath);
    string res = cmd.execute("@file!");

    EXPECT_EQ(res, "204 No Content");
    EXPECT_FALSE(fs::exists(dirPath + "/@file!"));
}


/*
 * 6. Delete file1 should NOT delete file1new
 */
TEST_F(BaseCommandTests, DeleteSimilarFileNames) {
    writeFile(dirPath + "/file1", "A");
    writeFile(dirPath + "/file1new", "B");

    DELETECommand cmd(comp, dirPath);

    string res = cmd.execute("file1");
    EXPECT_EQ(res, "204 No Content");

    EXPECT_FALSE(fs::exists(dirPath + "/file1"));
    EXPECT_TRUE(fs::exists(dirPath + "/file1new"));
}

/*
 * 7. Delete file1new should NOT delete file1
 */
TEST_F(BaseCommandTests, DeleteSimilarFileNamesReverse) {
    writeFile(dirPath + "/file1", "A");
    writeFile(dirPath + "/file1new", "B");

    DELETECommand cmd(comp, dirPath);

    string res = cmd.execute("file1new");
    EXPECT_EQ(res, "204 No Content");

    EXPECT_FALSE(fs::exists(dirPath + "/file1new"));
    EXPECT_TRUE(fs::exists(dirPath + "/file1"));
}

/*
 * 8. Delete twice → second time returns 404, if you delete the same file twice, the second time
 * should not work 
 */
TEST_F(BaseCommandTests, DeleteTwice) {
    writeFile(dirPath + "/temp", "text");

    DELETECommand cmd(comp, dirPath);

    string first = cmd.execute("temp");
    string second = cmd.execute("temp");

    EXPECT_EQ(first, "204 No Content");
    EXPECT_EQ(second, "404 Not Found");
}

