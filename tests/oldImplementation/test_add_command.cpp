#include "AddCommand.h"
#include "BaseCommandTests.h"
#include <fstream>
#include <iostream>
#include "CLIOutput.h"
#include "LocalFileManeger.h"

using namespace std;

/*
    AddCommandsTests is test class for testing the AddCommand class
*/
class AddCommandTests : public BaseCommandTests {
protected:
    AddCommand* cmd;
    CLIOutput* out;
    IFileManeger* fm;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        out = new CLIOutput();
        LocalFileManeger::setDirPath(dirPath);
        fm = LocalFileManeger::getInstance();
        cmd = new AddCommand(&comp, out, fm); 
    }
    void TearDown() override {
        delete cmd;
        delete out;
    }
};

/*-----------------------------------------
   Test: File should be created
------------------------------------------*/
TEST_F(AddCommandTests, FileExistsAfterExecution) {
    /*
        This test check if AddCommand create the files
        Creating exist.txt and check if it exist in the file 
    */
    string fileName = "exist.txt";
    string content = "AAAAAAAAAAAAA";
    string args = fileName + " " + content;

    // Run the command
    EXPECT_NO_THROW(cmd->execute(args));

    string filePath = dirPath + "/" + fileName;

    // Check if the file exist
    EXPECT_TRUE(filesystem::exists(filePath));
    // Remove the file from directory
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Content should match
------------------------------------------*/
TEST_F(AddCommandTests, FileContentIsCorrect) {
    /*
        This test check if the file created contain the right content
        Create file with add command and check if the content is right
    */
    string fileName = "myFile.txt";
    string content = "Thats the connnnnntent!";
    string args = fileName + " " + content;

    EXPECT_NO_THROW(cmd->execute(args));

    // Create the right path
    string filePath = dirPath + "/" + fileName;
    // Asserting the file exist
    ASSERT_TRUE(filesystem::exists(filePath));
    // Read the only line
    string line;
    ifstream file(filePath);
    getline(file, line);

    // Check the line with the compressor (Not really matter with DummyCompressor but relevant for real compressor)
    EXPECT_EQ(comp.decompress(line), content);
    // Remove the file from directory
    filesystem::remove(filePath);
}

/*-----------------------------------------
   Test: Invalid args should not create file
------------------------------------------*/
TEST_F(AddCommandTests, InvalidInputDoesNotCreateFile) {
    /*
        This test check if addCommand ignore invalid input
        Call excute the command and check that nothing appear
    */
    string fileName = "dont_appear.txt";
    string filePath = dirPath + "/" + fileName;

    // No args
    string args = "";
    EXPECT_NO_THROW(cmd->execute(args));
    EXPECT_FALSE(filesystem::exists(filePath));

    // Only filename
    args = fileName;
    EXPECT_NO_THROW(cmd->execute(args));
    EXPECT_FALSE(filesystem::exists(filePath));
}

/*-----------------------------------------
   Test: Whitespace inside content works
------------------------------------------*/
TEST_F(AddCommandTests, ContentWithSpacesPreserved) {
    /*
        This test ensures that content containing spaces is handled correctly
        and not broken by argument parsing inside AddCommand.
        Using content with spaces inside and check if it store it right
    */

    string fileName = "spaces.txt";
    string content = "Hello    world  with      multiple spaces!";
    string args = fileName + " " + content;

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
   Test: Multiple files added in a row
------------------------------------------*/
TEST_F(AddCommandTests, MultipleFilesCreatedCorrectly) {
    /*
        This test adds multiple files in sequence and checks that
        each file exists and contains the correct (decompressed) content.
    */

    vector<pair<string, string>> files = {{"a.txt", "AAA"},
                                        {"b.txt", "BBB"}, 
                                        {"c.txt", "CCC"}, 
                                        {"d.txt", "DDD"}};

    // Add all files
    for (auto& [name, content] : files) {
        string args = name + " " + content;
        EXPECT_NO_THROW(cmd->execute(args));
    }

    // Verify each file exists and has correct content
    for (auto& [name, content] : files) {
        string filePath = dirPath + "/" + name;

        ASSERT_TRUE(filesystem::exists(filePath));

        ifstream f(filePath);
        string line;
        getline(f, line);

        EXPECT_EQ(comp.decompress(line), content);

        filesystem::remove(filePath);
    }
}
