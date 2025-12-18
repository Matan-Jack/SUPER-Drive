#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <sstream>
#include <map>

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
 * TEST — createFile(newFile) returns true.
 */
TEST_F(FileManagerTests, CreateFile_New_ReturnsTrue) {
    EXPECT_TRUE(fm->createFile("a.txt", "hello"));
}

/*
 * TEST — createFile (newFile) actually creates file on disk.
 */
TEST_F(FileManagerTests, CreateFile_New_CreatesFile) {
    fm->createFile("a.txt", "hello");
    EXPECT_TRUE(fs::exists(dirPath + "/a.txt"));
}

/*
 * TEST — createFile writes correct content (verified RAW).
 */
TEST_F(FileManagerTests, CreateFile_New_WritesCorrectContent) {
    fm->createFile("a.txt", "hello");
    EXPECT_EQ(readRaw(dirPath + "/a.txt"), "hello");
}

/*
 * Test  — empty filename → throws invalid_argument.
 */
TEST_F(FileManagerTests, CreateFile_EmptyName_ThrowsException) {
     try {
        fm->createFile("", "data");
        FAIL() << "Expected invalid_argument for empty filename";
    }
    catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: File name can't be empty");
    }
}

/*
 * TEST — folder traversal ("folder/x") must not be allowed.
 */
TEST_F(FileManagerTests, CreateFile_PathTraversal_NotAllowed) {
    // The implementation will throw a runtime_error because ofstream fails
    // to open a file in a non-existent directory.
    try {
        fm->createFile("folder/x", "data");
        FAIL() << "Expected runtime_error for path traversal";
    } catch (const runtime_error& e) {
        EXPECT_FALSE(fs::exists(dirPath + "/folder/x"));
    }
}

/* ==========================================================
 *                       FILE EXIST
 * ========================================================== */

/*
 * TEST — fileExist returns true when file is present.
 */
TEST_F(FileManagerTests, FileExist_TrueIfExists) {
    writeRaw(dirPath + "/x", "data");
    EXPECT_TRUE(fm->fileExist("x"));
}

/*
 * TEST — fileExist returns false when file is missing.
 */
TEST_F(FileManagerTests, FileExist_FalseIfMissing) {
    EXPECT_FALSE(fm->fileExist("ghost"));
}

/* ==========================================================
 *                       READ FILE
 * ========================================================== */

/*
 * TEST — readFile returns exact content for real file.
 */
TEST_F(FileManagerTests, ReadFile_Existing_ReturnsContent) {
    writeRaw(dirPath + "/f", "abc");
    EXPECT_EQ(fm->readFile("f"), "abc");
}

/*
 * TEST — readFile(missing) → throws invalid_argument.
 */
TEST_F(FileManagerTests, ReadFile_Missing_ThrowsInvalidArgument) {
    try {
        fm->readFile("ghost");
        FAIL() << "Expected invalid_argument for missing file";
    }
    catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: No such file: ghost");
    }
}

/*
 * TEST — readFile(empty file) returns "".
 */
TEST_F(FileManagerTests, ReadFile_Empty_ReturnsEmptyString) {
    writeRaw(dirPath + "/empty", "");
    EXPECT_EQ(fm->readFile("empty"), "");
}

    

/* ==========================================================
 *                      WRITE TO FILE
 * ========================================================== */

/*
 * TEST — writeToFile appends to file and returns bytes written.
 */
TEST_F(FileManagerTests, WriteToFile_Append_ReturnsSize) {
    writeRaw(dirPath + "/t", "old");
    EXPECT_EQ(fm->writeToFile("t", " and new"), 8);
}

/*
 * TEST — writeToFile must append content on disk (verified RAW).
 */
TEST_F(FileManagerTests, WriteToFile_Append_WritesCorrectContent) {
    writeRaw(dirPath + "/t", "old");
    fm->writeToFile("t", "new");

    EXPECT_EQ(readRaw(dirPath + "/t"), "oldnew");
}

/*
 * TEST — createFile overwrites an existing file, and does not throw an exception.
 */
TEST_F(FileManagerTests, CreateFile_Existing_OverwritesContent) {
    writeRaw(dirPath + "/a.txt", "old");
    fm->createFile("a.txt", "new");
    EXPECT_EQ(readRaw(dirPath + "/a.txt"), "new");
}

/* ==========================================================
 *                        GET FILES
 * ========================================================== */


 // TEST — getFiles returns correct file count.
 
TEST_F(FileManagerTests, GetFiles_ReturnsCorrectCount) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");

    auto files = fm->getFiles();
    EXPECT_EQ(files.size(), 2);
}


// TEST — getFiles returns correct filename/content pairs.
 
TEST_F(FileManagerTests, GetFiles_ReturnsCorrectContent) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");

    auto files = fm->getFiles();

    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;

    EXPECT_EQ(m["a.txt"], "A");
    EXPECT_EQ(m["b.txt"], "B");
}


// TEST — getFiles on empty directory → empty vector.
 
TEST_F(FileManagerTests, GetFiles_EmptyDirectory) {
    EXPECT_TRUE(fm->getFiles().empty());
}


 // TEST — similar names must remain distinct (file vs file.txt).
 
TEST_F(FileManagerTests, GetFiles_SimilarNamesDistinct) {
    writeRaw(dirPath + "/file", "A");
    writeRaw(dirPath + "/file.txt", "B");

    auto files = fm->getFiles();

    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;

    EXPECT_EQ(m["file"], "A");
    EXPECT_EQ(m["file.txt"], "B");
}

// TEST- We want to check that the new function does not fail, and that a folder is actually created and not a file.
TEST_F(FileManagerTests, CreateDirectory_New_CreatesOnDisk) {
    EXPECT_TRUE(fm->createDirectory("d1"));
    EXPECT_TRUE(fs::is_directory(dirPath + "/d1"));
}

// TEST - We want to check that for a folder with an empty name - a specific error message will be thrown.
TEST_F(FileManagerTests, CreateDirectory_EmptyName_Throws) {
    try {
        fm->createDirectory("");
        FAIL() << "Expected invalid_argument";
    } catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: Directory name can't be empty");
    }
}

// TEST- For removeFile we want to make sure that if the file exists it was removed and we will get True
TEST_F(FileManagerTests, RemoveFile_Existing_Removes) {
    writeRaw(dirPath + "/x", "data");
    EXPECT_TRUE(fm->removeFile("x"));
    EXPECT_FALSE(fs::exists(dirPath + "/x"));
}

// TEST- Removing a non-existent file will return False.
TEST_F(FileManagerTests, RemoveFile_Missing_ReturnsFalse) {
    EXPECT_FALSE(fm->removeFile("ghost"));
}

// TEST- Checks that using removeDirectory that use in remove_all deletes the entire folder and its contents.
TEST_F(FileManagerTests, RemoveDirectory_Recursive_RemovesAll) {
    fm->createDirectory("d");
    writeRaw(dirPath + "/d/a.txt", "A");
    writeRaw(dirPath + "/d/b.txt", "B");

    EXPECT_TRUE(fm->removeDirectory("d"));
    EXPECT_FALSE(fs::exists(dirPath + "/d"));
}

//TEST- If a folder does not exist (compared to removeFile which returns false), we throw an exception and therefore need to make sure
TEST_F(FileManagerTests, RemoveDirectory_Missing_Throws) {
    try {
        fm->removeDirectory("noDir");
        FAIL() << "Expected invalid_argument";
    } catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: No such directory: noDir");
    }
}

//TEST- We will check if by changing the file name - the new name no longer exists, the new one was created and exists and the data remained the same - meaning that changing the file name will not affect the content of the file.
TEST_F(FileManagerTests, ChangeFileName_Existing_RenamesAndKeepsContent) {
    writeRaw(dirPath + "/old.txt", "DATA");

    EXPECT_TRUE(fm->changeFileName("old.txt", "new.txt"));

    EXPECT_FALSE(fs::exists(dirPath + "/old.txt"));
    EXPECT_TRUE(fs::exists(dirPath + "/new.txt"));
    EXPECT_EQ(readRaw(dirPath + "/new.txt"), "DATA");
}

// TEST - If we try to rename a file that does not exist (i.e. the source file does not exist) we will throw an error and make sure we received it.
TEST_F(FileManagerTests, ChangeFileName_Missing_Throws) {
    try {
        fm->changeFileName("missing.txt", "new.txt");
        FAIL() << "Expected invalid_argument";
    } catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: No such file: missing.txt");
    }
}

// TEST- If we try to rename a file to the name of a file that already exists, we will throw an error and make sure we received it.
TEST_F(FileManagerTests, ChangeFileName_TargetExists_Throws) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");
    try {
        fm->changeFileName("a.txt", "b.txt");
        FAIL() << "Expected invalid_argument";
    } catch (const invalid_argument& e) {
        EXPECT_STREQ(e.what(), "LocalFileManeger: File already exists: b.txt");
    }
}

// TEST - expects to receive for GetFiles the files in folders and subfolders (we will only receive the file name and not the entire path)
TEST_F(FileManagerTests, GetFiles_RecursiveIncludesSubDirFiles) {
    fm->createDirectory("sub");
    writeRaw(dirPath + "/root.txt", "R");
    writeRaw(dirPath + "/sub/in.txt", "S");
    auto files = fm->getFiles();
    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;
    EXPECT_EQ(m["root.txt"], "R");
    EXPECT_EQ(m["in.txt"], "S");
}

