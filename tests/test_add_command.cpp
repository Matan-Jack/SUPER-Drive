#include "../src/AddCommand.h"
#include "BaseCommandTests.h"
#include <fstream>
#include <iostream>

using namespace std;


class AddCommandTests : public BaseCommandTests {
protected:
    AddCommand* cmd;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        cmd = new AddCommand(comp); 
    }
    void TearDown() override {delete cmd; }
};

/*-----------------------------------------
   Test: File should be created
------------------------------------------*/
TEST_F(AddCommandTests, FileExistsAfterExecution) {
    string fileName = "exist.txt";
    string content = "AAAAAAAAAAAAA";
    vector<string> args = {fileName, content};

    EXPECT_NO_THROW(cmd->execute(args));

    string filePath = dirPath + "/" + fileName;

    EXPECT_TRUE(filesystem::exists(filePath));
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Content should match
------------------------------------------*/
TEST_F(AddCommandTests, FileContentIsCorrect) {
    string fileName = "myFile.txt";
    string content = "Thats the connnnnntent!";
    vector<string> args = {fileName, content};

    EXPECT_NO_THROW(cmd->execute(args));

    string filePath = dirPath + "/" + fileName;

    ASSERT_TRUE(filesystem::exists(filePath));

    string line;
    ifstream file(filePath);
    getline(file, line);

    EXPECT_EQ(comp.decompress(line), content);
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Invalid args should not create file
------------------------------------------*/
TEST_F(AddCommandTests, InvalidInputDoesNotCreateFile) {
    string fileName = "dont_appear.txt";
    string filePath = dirPath + "/" + fileName;

    // No args
    vector<string> args = {};
    EXPECT_NO_THROW(cmd->execute(args));
    EXPECT_FALSE(filesystem::exists(filePath));

    // Only filename
    args = {fileName};
    EXPECT_NO_THROW(cmd->execute(args));
    EXPECT_FALSE(filesystem::exists(filePath));
}
