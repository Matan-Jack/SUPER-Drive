#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <sstream>

#include "../src/LocalFileManeger.h"
#include "BaseCommandTests.h"

using namespace std;
namespace fs = std::filesystem;

// RAW DISK HELPERS (NO FileManager)

// Write directly to disk — used for isolated tests
static void writeRaw(const string& path, const string& content) {
    ofstream out(path);
    out << content;
}

// Read directly from disk — used to verify file content
static string readRaw(const string& path) {
    ifstream in(path);
    stringstream ss;
    ss << in.rdbuf();     // read whole file
    return ss.str();
}

/* 
 * TEST FIXTURE
*/

class FileManagerTests : public BaseCommandTests {
protected:
    LocalFileManeger* fm;
    
    void SetUp() override {
        BaseCommandTests::SetUp();
        LocalFileManeger::setDirPath(dirPath);
        fm = LocalFileManeger::getInstance();
    }
};

/* ==========================================================
 *                      CREATE FILE
 * ========================================================== */

/*
 * Test 1 — createFile(newFile) returns true.
 */
TEST_F(FileManagerTests, CreateFile_New_ReturnsTrue) {
    EXPECT_TRUE(fm->createFile("a.txt", "hello"));
}

/*
 * Test 2 — createFile (newFile) actually creates file on disk.
 */
TEST_F(FileManagerTests, CreateFile_New_CreatesFile) {
    fm->createFile("a.txt", "hello");
    EXPECT_TRUE(fs::exists(dirPath + "/a.txt"));
}

/*
 * Test 3 — createFile writes correct content (verified RAW).
 */
TEST_F(FileManagerTests, CreateFile_New_WritesCorrectContent) {
    fm->createFile("a.txt", "hello");
    EXPECT_EQ(readRaw(dirPath + "/a.txt"), "hello");
}

/*
 * Test 4 — createFile(existing) returns false.
 */
TEST_F(FileManagerTests, CreateFile_Existing_ReturnsFalse) {
    writeRaw(dirPath + "/a.txt", "old");
    EXPECT_FALSE(fm->createFile("a.txt", "new"));
}

/*
 * Test 5 — createFile(existing) must NOT overwrite content.
 */
TEST_F(FileManagerTests, CreateFile_Existing_DoesNotOverwrite) {
    writeRaw(dirPath + "/a.txt", "old");
    fm->createFile("a.txt", "new");

    EXPECT_EQ(readRaw(dirPath + "/a.txt"), "old");
}

/*
 * Test 6 — empty filename → false.
 */
TEST_F(FileManagerTests, CreateFile_EmptyName_ReturnsFalse) {
     try {
        fm->>createFile("", "data");
        FAIL() << "Expected MISSING_FILE_NAME";
    }
    catch (const runtime_error& e) {
        EXPECT_STREQ(e.what(), "MISSING_FILE_NAME");
    }
}

/*
 * Test 7 — folder traversal ("folder/x") must not be allowed.
 */
TEST_F(FileManagerTests, CreateFile_PathTraversal_NotAllowed) {
    EXPECT_FALSE(fm->createFile("folder/x", "data"));
    EXPECT_FALSE(fs::exists(dirPath + "/folder/x"));
}

/* ==========================================================
 *                       FILE EXIST
 * ========================================================== */

/*
 * Test 8 — fileExist returns true when file is present.
 */
TEST_F(FileManagerTests, FileExist_TrueIfExists) {
    writeRaw(dirPath + "/x", "data");
    EXPECT_TRUE(fm->fileExist("x"));
}

/*
 * Test 9 — fileExist returns false when file is missing.
 */
TEST_F(FileManagerTests, FileExist_FalseIfMissing) {
    EXPECT_FALSE(fm->fileExist("ghost"));
}

/* ==========================================================
 *                       READ FILE
 * ========================================================== */

/*
 * Test 10 — readFile returns exact content for real file.
 */
TEST_F(FileManagerTests, ReadFile_Existing_ReturnsContent) {
    writeRaw(dirPath + "/f", "abc");
    EXPECT_EQ(fm->readFile("f"), "abc");
}

/*
 * Test 11 — readFile(missing) → throws "NOT_FOUND".
 */
TEST_F(FileManagerTests, ReadFile_Missing_ThrowsNotFound) {
    try {
        fm->readFile("ghost");
        FAIL() << "Expected NOT_FOUND";
    }
    catch (const runtime_error& e) {
        EXPECT_STREQ(e.what(), "NOT_FOUND");
    }
}

/*
 * Test 12 — readFile(empty file) returns "".
 */
TEST_F(FileManagerTests, ReadFile_Empty_ThrowsEmptyFile) {
    writeRaw(dirPath + "/empty", "");
    EXPECT_EQ(fm->readFile("empty"), "");

    

/* ==========================================================
 *                      WRITE TO FILE


 * Test 13 — writeToFile overwrites file content and returns bytes written.
 
TEST_F(FileManagerTests, WriteToFile_Overwrite_ReturnsSize) {
    writeRaw(dirPath + "/t", "old");
    EXPECT_EQ(fm->writeToFile("t", "new"), 3);
}

/*
 * Test 14 — writeToFile must overwrite content on disk (verified RAW).
 
TEST_F(FileManagerTests, WriteToFile_Overwrite_WritesCorrectContent) {
    writeRaw(dirPath + "/t", "old");
    fm->writeToFile("t", "new");

    EXPECT_EQ(readRaw(dirPath + "/t"), "new");
}

/*
 * Test 15 — writeToFile(missing file) returns 0.
 
TEST_F(FileManagerTests, WriteToFile_Missing_ReturnsZero) {
    EXPECT_EQ(fm->writeToFile("ghost", "xxx"), 0);
}

/*
 * Test 16 — writeToFile(missing) must NOT create file.
 
TEST_F(FileManagerTests, WriteToFile_Missing_DoesNotCreate) {
    fm->writeToFile("ghost", "xxx");
    EXPECT_FALSE(fs::exists(dirPath + "/ghost"));
}
 * ========================================================== 
 */

/* ==========================================================
 *                        GET FILES
 * ========================================================== */

/*
 * Test 17 — getFiles returns correct file count.
 
TEST_F(FileManagerTests, GetFiles_ReturnsCorrectCount) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");

    auto files = fm->getFiles();
    EXPECT_EQ(files.size(), 2);
}

/*
 * Test 18 — getFiles returns correct filename/content pairs.
 
TEST_F(FileManagerTests, GetFiles_ReturnsCorrectContent) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");

    auto files = fm->getFiles();

    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;

    EXPECT_EQ(m["a.txt"], "A");
    EXPECT_EQ(m["b.txt"], "B");
}

/*
 * Test 19 — getFiles on empty directory → empty vector.
 
TEST_F(FileManagerTests, GetFiles_EmptyDirectory) {
    EXPECT_TRUE(fm->getFiles().empty());
}

/*
 * Test 20 — similar names must remain distinct (file vs file.txt).
 
TEST_F(FileManagerTests, GetFiles_SimilarNamesDistinct) {
    writeRaw(dirPath + "/file", "A");
    writeRaw(dirPath + "/file.txt", "B");

    auto files = fm->getFiles();

    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;

    EXPECT_EQ(m["file"], "A");
    EXPECT_EQ(m["file.txt"], "B");
}
*/