#include <gtest/gtest.h>
#include <fstream>
#include <filesystem>
#include <string>

#include "BaseCommandTests.h"       // Your fixture
#include "../src/POSTCommand.h"     // Your command class
#include "../src/ICompressor.h"
#include "../src/GETCommand.h"     // Your command class
#include "../src/SEARCHCommand.h"     // Your command class
#include "../src/DELETECommand.h"     // Your command class

using namespace std;

//
// Helper: reads the content of a file easily
//
static string readFile(const string& path) {
    ifstream in(path);
    string content((istreambuf_iterator<char>(in)),
                    istreambuf_iterator<char>());
    return content;
}

/*
 * 2. Mixed-case command
 */
TEST_F(BaseCommandTests, PostMixedCase) {
    POSTCommand cmd(comp, dirPath);

    string res = cmd.execute("pOsT fileX abc");

    EXPECT_EQ(res, "201 Created");
    EXPECT_TRUE(filesystem::exists(dirPath + "/fileX"));
    EXPECT_EQ(readFile(dirPath + "/fileX"), "abc");
}