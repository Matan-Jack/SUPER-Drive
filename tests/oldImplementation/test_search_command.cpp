#include "BaseCommandTests.h"
#include "SearchCommand.h"
#include <fstream>
#include "CLIOutput.h"
#include "LocalFileManeger.h"

using namespace std;

/*
    SearchCommandsTests is test class for testing the SearchCommand class
*/
class SearchCommandTests : public BaseCommandTests {
protected:
    SearchCommand* cmd;
    CLIOutput* out;
    IFileManeger* fm;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        out = new CLIOutput();
        LocalFileManeger::setDirPath(dirPath);
        fm = LocalFileManeger::getInstance();
        cmd = new SearchCommand(&comp, out, fm); 
    }
    void TearDown() override { 
        delete cmd;
        delete out;
    }

    /*
        The function createFiles implement all the files it gets from the vector argument.
        It got name and content to every file.
        The function help to run faster the search command tests.
    */
    void createFiles(const vector<pair<string, string>>& files) {
        for (const auto& [name, expectedOutput] : files) {
            // get the full path
            string fullPath = dirPath + "/" + name;

            // Create the file
            ofstream out(fullPath);
            if (!out.is_open()) {
                throw runtime_error("Failed to create file: " + fullPath);
            }

            // Write the content to the file
            out << expectedOutput;
        }
    }

    void cleanupFiles() {
        // convert dirPath (string) to filesystem::path on the fly
        filesystem::path p(dirPath);

        if (filesystem::exists(p)) {
             // Clean test directory after each test
            for (auto& entry : filesystem::directory_iterator(dirPath)) {
                filesystem::remove(entry.path());
            }
        }
    }

};

TEST_F(SearchCommandTests, CheckOutput) {
    /*
    This test check if search have the right output.
    Creating few files and check the output of the command
    */
    createFiles({
        {"a.txt", "AAAA"},
        {"b.txt", "AABB"},
        {"c.txt", "CCCBAAABB"}
    });

    // Catch stdout
    testing::internal::CaptureStdout();
    // Run with the pattern AAA
    EXPECT_NO_THROW(cmd->execute("AAA"));
    // Get the output and free stdout
    string output = testing::internal::GetCapturedStdout();
    // Check if the output is correct
    string expectedOutput = "a.txt c.txt\n";
    EXPECT_EQ(output, expectedOutput);

    // Now we do it all again but with pattern BB
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute("BB"));
    output = testing::internal::GetCapturedStdout();
    expectedOutput = "b.txt c.txt\n";
    EXPECT_EQ(output, expectedOutput);

    // Clean the directory
    cleanupFiles();
}

TEST_F(SearchCommandTests, PatternNotFound) {
    /*
    This test check if search have no output if the pattern not found.
    Creating few files and check the output of the command
    */
    createFiles({
        {"a.txt", "hello world"},
        {"b.log", "some log data"},
        {"c.txt", "just some jibrish"}
    });
    
    // Catching stdout
    testing::internal::CaptureStdout();
    // Run the command with pattern that do not appear anyway
    EXPECT_NO_THROW(cmd->execute("BBB"));
    // Get the output and free stdout
    string output = testing::internal::GetCapturedStdout();
    // Check if the output match
    EXPECT_EQ(output, "\n");
    // Clean the directory
    cleanupFiles();
}

/*-----------------------------------------
   Test: Partial matches
------------------------------------------*/
TEST_F(SearchCommandTests, PartialMatchPattern) {
    /*
        This test ensures SearchCommand only matches exact substrings
        and does not perform fuzzy/partial matching.
    */

    createFiles({
        {"a.txt", "abcdef"},
        {"b.txt", "abc def"},
        {"c.txt", "ab cdef"},   // That content does not contain "abc"
        {"d.txt", "zzzabczzz"}
    });

    // Catch stdout
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute("abc"));
    // Get output and free release stdout
    string output = testing::internal::GetCapturedStdout();

    string expected = "a.txt b.txt d.txt\n";

    EXPECT_EQ(output, expected);

    cleanupFiles();
}

/*-----------------------------------------
   Test: Empty pattern is invalid input
------------------------------------------*/
TEST_F(SearchCommandTests, EmptyPatternInvalidInput) {
    /*
        This test checks that an empty pattern is treated as invalid input.
        The command should print nothing
    */

    createFiles({
        {"a.txt", "abc"},
        {"b.txt", "xyz"},
        {"c.txt", "something"}
    });

    // Catch stdout
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute(""));
    // Get the output and release stdout
    string output = testing::internal::GetCapturedStdout();

    EXPECT_EQ(output, "");

    cleanupFiles();
}
