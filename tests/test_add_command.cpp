#include <gtest/gtest.h>
#include "../src/AddCommand.h"
#include "DummyCompressor.h"
#include <cstdlib>
#include <cstdio>


using namespace std;

const char* myVar = "MY_VAR"; // Change it later after 
DummyCompressor c;
AddCommand cmd(c);

TEST(AddCommandTests, FileExist) {
    // Exactue the command
    string fileName = "exist.txt", content = "AAAAAAAAAAAAA";
    vector<string> args = {fileName, content};
    cmd.exacute(args);

    // Get the location of the directory
    string dirPath(getenv(myVar));
    // Check if the file exist there
    string filePath = dirPath + '/' + fileName, line;
    bool exist = filesystem::exists(filePath);
    EXPECT_TRUE(exist);

    // Clean the directory
    if (exist)  {
        int status = remove(filePath);
        if (status) cerr << "faild to clear the file" << endl;
    }
}

TEST(AddCommandTests, Output) {
    string fileName = "myFile.txt", content = "Thats the connnnnntent!";
    vector<string> args = {fileName, content};
    cmd.exacute(args);

    // Get the path to directory
    string dirPath(getenv(myVar));
    string filePath = dirPath + '/' + fileName, line;
    // Read the content of the file
    ifstream file(filePath);
    getline(file, line);
    EXPECT_EQ(c.decompress(line), content);

    // Clean the Directory
    file.close();
    int status = remove(filePath);
    if (status) cerr << "faild to clear the file" << endl;
}

TEST(AddCommandTests, InvalidInput) {
    // Get the path to directory and create the name of the file
    string dirPath(getenv(myVar));
    string fileName = "dont_appear.txt", filePath = dirPath + "/" + fileName;

    // Run with no args
    vector<string> args = {};
    cmd.exacute(args);
    bool notExist = !(filesystem::exists(filePath));
    EXPECT_TRUE(notExist);

    // Run only with file name
    args.push_back(fileName);
    cmd.exacture(args);
    notExist = !(filesystem::exists(filePath));
    EXPECT_TRUE(notExist);
}

/*
    store that for pther tests
    testing::internal::CaptureStdout();

    std::string output = testing::internal::GetCapturedStdout();
*/