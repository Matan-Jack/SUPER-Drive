#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>

#include "../src/LocalFileManeger.h"
#include "BaseFileManagerTest.h"

using namespace std;
namespace fs = std::filesystem;

// Helper for writing directly into test directory
static void writeRaw(const string& path, const string& content) {
    ofstream out(path);
    out << content;
}

/*
 * 1. createFile → creates new file
 */
TEST_F(BaseFileManagerTest, CreateNewFile_ReturnsTrue) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();

    bool res = fm->createFile("a.txt", "hello");

    EXPECT_TRUE(res);
    EXPECT_TRUE(fs::exists(dirPath + "/a.txt"));
}

/*
 * ==========================================================
 * 2. createFile on existing file → returns false, does NOT overwrite
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, CreateExistingFile_ReturnsFalse) {
    writeRaw(dirPath + "/a.txt", "old");

    LocalFileManeger* fm = LocalFileManeger::getInstance();
    bool res = fm->createFile("a.txt", "new");

    EXPECT_FALSE(res);
    EXPECT_EQ(fm->readFile("a.txt"), "old");
}

/*
 * ==========================================================
 * 3. FileExist works correctly
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, FileExist_Check) {
    writeRaw(dirPath + "/x", "data");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    EXPECT_TRUE(fm->fileExist("x"));
    EXPECT_FALSE(fm->fileExist("nope"));
}

/*
 * ==========================================================
 * 4. readFile existing file
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, ReadFile_Existing) {
    writeRaw(dirPath + "/f", "abc");

    LocalFileManeger* fm = LocalFileManeger::getInstance();
    EXPECT_EQ(fm->readFile("f"), "abc");
}

/*
 * ==========================================================
 * 5. readFile missing file → throws NOT_FOUND
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, ReadFile_Missing_ThrowsNotFound) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();

    try {
        fm->readFile("ghost");
        FAIL() << "Expected runtime_error";
    }
    catch (const std::runtime_error& e) {
        EXPECT_STREQ(e.what(), "NOT_FOUND");
    }
}

/*
 * ==========================================================
 * 6. readFile empty file → throws EMPTY_FILE
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, ReadFile_EmptyFile_ThrowsEmptyFile) {
    writeRaw(dirPath + "/empty", "");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    try {
        fm->readFile("empty");
        FAIL() << "Expected runtime_error";
    }
    catch (const std::runtime_error& e) {
        EXPECT_STREQ(e.what(), "EMPTY_FILE");
    }
}

/*
 * ==========================================================
 * 7. Ensure different exceptions for missing vs empty file
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, ReadFile_DifferentErrors) {
    writeRaw(dirPath + "/empty", "");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    try {
        fm->readFile("ghost");
        FAIL();
    } catch (const std::runtime_error& e) {
        EXPECT_STREQ(e.what(), "NOT_FOUND");
    }

    try {
        fm->readFile("empty");
        FAIL();
    } catch (const std::runtime_error& e) {
        EXPECT_STREQ(e.what(), "EMPTY_FILE");
    }
}

/*
 * ==========================================================
 * 8. writeToFile overwrite existing file
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, WriteToFile_Overwrite) {
    writeRaw(dirPath + "/t", "old");

    LocalFileManeger* fm = LocalFileManeger::getInstance();
    size_t written = fm->writeToFile("t", "new");

    EXPECT_EQ(written, 3);
    EXPECT_EQ(fm->readFile("t"), "new");
}

/*
 * ==========================================================
 * 9. writeToFile on missing file → return 0
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, WriteToFile_Missing_ReturnsZero) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();
    EXPECT_EQ(fm->writeToFile("ghost", "xxx"), 0);
    EXPECT_FALSE(fs::exists(dirPath + "/ghost"));
}

/*
 * ==========================================================
 * 10. getFiles returns all files with content
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, GetFiles_ReturnsAll) {
    writeRaw(dirPath + "/a.txt", "A");
    writeRaw(dirPath + "/b.txt", "B");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    auto files = fm->getFiles();
    ASSERT_EQ(files.size(), 2);

    map<string,string> m;
    for (auto& p : files) m[p.first] = p.second;

    EXPECT_EQ(m["a.txt"], "A");
    EXPECT_EQ(m["b.txt"], "B");
}

/*
 * ==========================================================
 * 11. getFiles empty directory
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, GetFiles_EmptyDir) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();
    auto files = fm->getFiles();

    EXPECT_TRUE(files.empty());
}

/*
 * ==========================================================
 * 12. Similar names: writing to file1 does NOT affect file1new
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, SimilarNames_WriteOnlyToExactMatch) {
    writeRaw(dirPath + "/file1", "A");
    writeRaw(dirPath + "/file1new", "B");

    LocalFileManeger* fm = LocalFileManeger::getInstance();
    fm->writeToFile("file1", "C");

    EXPECT_EQ(fm->readFile("file1"), "C");
    EXPECT_EQ(fm->readFile("file1new"), "B");
}

/*
 * ==========================================================
 * 13. createFile should not allow folder traversal
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, CreateFile_PathInjection_NotAllowed) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();

    bool res = fm->createFile("folder/x", "data");

    EXPECT_FALSE(res);
    EXPECT_FALSE(fs::exists(dirPath + "/folder/x"));
}

/*
 * ==========================================================
 * 14. createFile with empty filename → return false
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, CreateFile_EmptyName_ReturnsFalse) {
    LocalFileManeger* fm = LocalFileManeger::getInstance();

    EXPECT_FALSE(fm->createFile("", "data"));
}

/*
 * ==========================================================
 * 15. readFile: similar names must be distinct
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, ReadFile_SimilarNamesDistinct) {
    writeRaw(dirPath + "/file", "");
    writeRaw(dirPath + "/file.txt", "X");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    try {
        fm->readFile("file");
        FAIL();
    } catch (const std::runtime_error& e) {
        EXPECT_STREQ(e.what(), "EMPTY_FILE");
    }

    EXPECT_NO_THROW(fm->readFile("file.txt"));
}

/*
 * ==========================================================
 * 16. Concurrency: many writes should not corrupt data
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, Concurrency_Write_NoCorruption) {
    writeRaw(dirPath + "/log.txt", "");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    vector<thread> threads;
    for (int i = 0; i < 8; i++) {
        threads.emplace_back([&]() {
            for (int j = 0; j < 200; j++)
                fm->writeToFile("log.txt", "x");
        });
    }

    for (auto& t : threads) t.join();

    EXPECT_EQ(fm->readFile("log.txt").size(), 8 * 200);
}

/*
 * ==========================================================
 * 17. Concurrency: reading + writing simultaneously
 * ==========================================================
 */
TEST_F(BaseFileManagerTest, Concurrency_ReadWrite) {
    writeRaw(dirPath + "/t.txt", "start");

    LocalFileManeger* fm = LocalFileManeger::getInstance();

    thread writer([&]() {
        for (int i = 0; i < 200; i++)
            fm->writeToFile("t.txt", "x");
    });

    thread reader([&]() {
        for (int i = 0; i < 200; i++) {
            string s = fm->readFile("t.txt");
            EXPECT_FALSE(s.empty());
        }
    });

    writer.join();
    reader.join();
}

