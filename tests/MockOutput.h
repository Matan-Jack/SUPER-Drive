#include <gtest/gtest.h>
#include <string>
#include "BaseCommandTests.h"       // Your fixture
#include "../src/POSTCommand.h"     // POSTCommand class
#include "MockFileManager.h"        // Your own mock
#include "../src/IOutputDevice.h"

class MockOutput : public IOutputDevice {
public:
    void send(std::string msg) override {
        cout << msg 
    }

    void err(std::string err) override {
        cout << err }
};