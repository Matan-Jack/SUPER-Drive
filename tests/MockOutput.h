#include <gtest/gtest.h>
#include <string>

#include "BaseCommandTests.h"       // Your fixture
#include "../src/POSTCommand.h"     // POSTCommand class
#include "MockFileManager.h"        // Your own mock
#include "../src/IOutput.h"

class MockOutput : public IOutput {
public:
    std::vector<std::string> messages;

    void print(std::string msg) override {
        messages.push_back(msg);
    }

    void clear() { messages.clear(); }
};