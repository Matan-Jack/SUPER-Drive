#include "BaseCommandTests.h"
#include "../src/SearchCommand.h"
#include <fstream>

using namespace std;

/*---------------------------------------------------------
    Test Fixture for SearchCommand
----------------------------------------------------------*/
class SearchCommandTests : public BaseCommandTests {
protected:
    SearchCommand* cmd;

public:
    void SetUp() override {
        BaseCommandTests::SetUp();
        cmd = new SearchCommand(comp); 
    }
    void TearDown() override { delete cmd; }

    void createFiles(const vector<pair<string, string>>& files) {
        for (const auto& [name, expectedOutput] : files) {
            string fullPath = dirPath + "/" + name;

            ofstream out(fullPath);
            if (!out.is_open()) {
                throw runtime_error("Failed to create file: " + fullPath);
            }

            out << expectedOutput;
        }
    }

    void cleanupFiles() {
        // convert dirPath (string) to filesystem::path on the fly
        filesystem::path p(dirPath);

        if (filesystem::exists(p)) {
             // Clean test directory before each test
            for (auto& entry : filesystem::directory_iterator(dirPath)) {
                filesystem::remove(entry.path());
            }
        }
    }

};

TEST_F(SearchCommandTests, CheckOutput) {
    createFiles({
        {"a.txt", "AAAA"},
        {"b.txt", "AABB"},
        {"c.txt", "CCCBAAABB"}
    });

    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute({"AAA"}));
    string output = testing::internal::GetCapturedStdout();
    string expectedOutput = "a.txt c.txt\n";
    EXPECT_EQ(output, expectedOutput);

    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute({"BB"}));
    output = testing::internal::GetCapturedStdout();
    expectedOutput = "b.txt c.txt\n";
    EXPECT_EQ(output, expectedOutput);

    cleanupFiles();
}

TEST_F(SearchCommandTests, PatternNotFound) {
    createFiles({
        {"a.txt", "hello world"},
        {"b.log", "some log data"},
        {"c.txt", "inside nested folder"}
    });
    
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd->execute({"BBB"}));
    string output = testing::internal::GetCapturedStdout();
    EXPECT_EQ(output, "\n");

    cleanupFiles();
}

