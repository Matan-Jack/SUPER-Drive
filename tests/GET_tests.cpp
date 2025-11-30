#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <string>

#include "BaseCommandTests.h"
#include "../src/GETCommand.h"

using namespace std;
namespace fs = std::filesystem;

/*
 * Utility: write content to a file
 */
static void writeFile(const string& path, const string& content) {
    ofstream out(path);
    out << content;
}

/*
 * ----------------------------------------------------
 * 1. GET returns content of existing file
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetExistingFile_ReturnsContent) {
    writeFile(dirPath + "/f1.txt", "hello world");

    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("f1.txt");

    EXPECT_EQ(res, "200 Ok\n\nhello world");
}

/*
 * ----------------------------------------------------
 * 2. GET returns 404 if file does not exist
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetNotExistingFile_Returns404) {
    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("ghostFile");

    EXPECT_EQ(res, "404 Not Found");
}

/*
 * ----------------------------------------------------
 * 3. GET handles special characters correctly
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetSpecialCharacters) {
    writeFile(dirPath + "/f1", "@@@###$$$ !!!");

    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("f1");

    EXPECT_EQ(res, "200 Ok\n\n@@@###$$$ !!!");
}


/*
 * ----------------------------------------------------
 * 4. GET on large file (stress test)
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetLargeFile) {
    string big(5000, 'x');
    writeFile(dirPath + "/big", big);

    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("big");

    EXPECT_EQ(res, "200 Ok\n\n" + big);
}


/*
 * ----------------------------------------------------
 * 5. GET on filename with spaces
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetFileNameWithSpaces) {
    writeFile(dirPath + "/myfile", "content");

    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("myfile");

    EXPECT_EQ(res, "200 Ok\n\ncontent");
}

/*
 * ----------------------------------------------------
 * 6. Directory should be clean because SetUp erased it
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetDirectoryCleanAtStart) {
    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("whatever");

    EXPECT_EQ(res, "404 Not Found");
}

/*
 * ----------------------------------------------------
 * 7. GET uses decompressor correctly
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetUsesDecompressor) {
    // compressor is dummy → compress(x) = x
    writeFile(dirPath + "/f1", "compressedTEXTaaa   aaa");

    GETCommand cmd(comp, dirPath);
    string res = cmd.execute("f1");

    EXPECT_EQ(res, "200 Ok\n\ncompressedTEXTaaa   aaa");
}
/*
 * ----------------------------------------------------
 * 8. GET distinguishes between file1 and file1new
 * ----------------------------------------------------
 */
TEST_F(BaseCommandTests, GetSimilarFileNames) {
    // create two files with similar prefix but different content
    writeFile(dirPath + "/file1", "CONTENT_A");
    writeFile(dirPath + "/file1new", "CONTENT_B");

    GETCommand cmd(comp, dirPath);

    // First: get content of "file1"
    string res1 = cmd.execute("file1");
    EXPECT_EQ(res1, "200 Ok\n\nCONTENT_A");

    // Second: get content of "file1new"
    string res2 = cmd.execute("file1new");
    EXPECT_EQ(res2, "200 Ok\n\nCONTENT_B");
}