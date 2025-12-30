#include "BaseCommandTests.h"
#include "GetCommand.h"
#include <iostream>
#include <fstream>
#include "CLIOutput.h"
#include "LocalFileManeger.h"

using namespace std;

/*
    GetCommandsTests is test class for testing the GetCommand class
*/
class GetCommandTests : public BaseCommandTests {
protected:
    GetCommand* cmd;
    CLIOutput* out;
    IFileManeger* fm;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        // Getting the right cmd pointer
        out = new CLIOutput();
        LocalFileManeger::setDirPath(dirPath);
        fm = LocalFileManeger::getInstance();
        cmd = new GetCommand(&comp, out, fm); 
    }
    void TearDown() override { 
        delete cmd;
        delete out;
    }
};

/*-----------------------------------------
   Test: Should get the right output
------------------------------------------*/
TEST_F(GetCommandTests, BasicOutput) {
    /*
    This test check the basic output of the get command
    Create file with content and then check if get can print it
    */

    string fileName = "f.txt";
    string filePath = dirPath + '/' + fileName;
    string content = "Hello World!";

    // Write the content to the file
    ofstream file(filePath);
    ASSERT_TRUE(filesystem::exists(filePath));
    file << content;
    // Close the file to save the content
    file.close();
    // Catch the stdout output
    testing::internal::CaptureStdout();
    // Run the command
    EXPECT_NO_THROW(cmd->execute(fileName));
    // Get the output and free stdout
    string output = testing::internal::GetCapturedStdout();
    // Check if output match the content
    EXPECT_EQ(output, content + '\n');
    // Remove the file
    filesystem::remove(filePath);
}

TEST_F(GetCommandTests, PrintsContentWithSpaces) {
    /*
    This test ensures that GetCommand prints content containing spaces
    exactly as stored.
    */
    string fileName = "spaces.txt";
    string filePath = dirPath + '/' + fileName;
    string content = "Hello    World!   Time     to      party    &*^%#^7$";

    // Write the content to the file
    ofstream file(filePath);
    ASSERT_TRUE(filesystem::exists(filePath));
    file << content;
    file.close();

    // Catch the stdout output
    testing::internal::CaptureStdout();
    // Run the command
    EXPECT_NO_THROW(cmd->execute(fileName));
    // Get the output and free stdout
    string output = testing::internal::GetCapturedStdout();
    // Check if output match the content
    EXPECT_EQ(output, content + '\n');

    // Remove the file
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Should print nothing
------------------------------------------*/
TEST_F(GetCommandTests, FileNotExist) {
    /*
    This test check if the command ignore from invalid input
    Send none existing file name to the command and check if there is no output
    */

    string fileName = "not_exist.txt";
    string filePath = dirPath + '/' + fileName;
    // Assert the file does not exist
    ASSERT_FALSE(filesystem::exists(filePath));
    // Catch the stdout output
    testing::internal::CaptureStdout();
    // Run the command
    EXPECT_NO_THROW(cmd->execute(fileName));
    // Get the output and free stdout
    string output = testing::internal::GetCapturedStdout();
    // Check if there is no output
    EXPECT_EQ(output, "\n");
}