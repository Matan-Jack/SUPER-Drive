#include "BaseCommandTests.h"
#include "../src/SearchCommand.h"

using namespace std;

/*---------------------------------------------------------
    Test Fixture for SearchCommand
----------------------------------------------------------*/
class SearchCommandTests : public BaseCommandTests {
protected:
    SearchCommand cmd;

    void createFiles(const vector<:pair<string, string>>& files) {

        for (const auto& [name, content] : files) {
            string fullPath = dirPath + '/' + name;

            ofstream out(fullPath);
            if (!out.is_open()) {
                throw runtime_error("Failed to create file: " + fullPath.string());
            }

            out << content;
        }
    }

    void cleanupFiles() {
        if (filesystem::exists(dirPath)) {
            error_code ec;
            filesystem::remove_all(dirPath, ec);

            if (ec) {
                throw runtime_error("Failed to clean directory: " + dirPath.string());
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
    EXPECT_NO_THROW(cmd.execute({"AAA"}));
    string output = testing::internal::GetCapturedStdout();
    string content = "a.txt\nc.txt\n";
    EXPECT_EQ(output, content);

    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd.execute({"BB"}));
    output = testing::internal::GetCapturedStdout();
    content = "b.txt\nc.txt\n";
    EXPECT_EQ(output, content);

    cleanupFiles();
}

TEST_F(SearchCommandTests, PatternNotFound) {
    createFiles({
        {"a.txt", "AAAA"},
        {"b.txt", "AABB"},
        {"c.txt", "CCCBAAABB"}
    });
   
    testing::internal::CaptureStdout();
    EXPECT_NO_THROW(cmd.execute({"BBB"}));
    string output = testing::internal::GetCapturedStdout();
    EXPECT_EQ(output, "");

    cleanupFiles();
}

