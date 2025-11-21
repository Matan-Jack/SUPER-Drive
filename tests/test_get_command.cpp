#include "BaseCommandTests.h"
#include "../src/GetCommand.h"
#include <iostream>
#include <fstream>



using namespace std;

class GetCommandTests : public BaseCommandTests {
protected:
    GetCommand* cmd;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        cmd = new GetCommand(comp); 
    }
    void TearDown() override { delete cmd; }
};

/*-----------------------------------------
   Test: Should get the right output
------------------------------------------*/
TEST_F(GetCommandTests, BasicOutput) {
    string fileName = "f.txt";
    string filePath = dirPath + '/' + fileName;
    string content = "Hello World!";
    ofstream file(filePath);
    ASSERT_TRUE(filesystem::exists(filePath));
    file << content;
    file.close();
    vector<string> args = {fileName};
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute(args));
    string output = testing::internal::GetCapturedStdout();
    EXPECT_EQ(output, content + '\n');
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Should print nothing
------------------------------------------*/
TEST_F(GetCommandTests, FileNotExist) {
    string fileName = "not_exist.txt";
    string filePath = dirPath + '/' + fileName;
    ASSERT_FALSE(filesystem::exists(filePath));
    vector<string> args = {fileName};
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute(args));
    string output = testing::internal::GetCapturedStdout();
    EXPECT_EQ(output, "\n");
}