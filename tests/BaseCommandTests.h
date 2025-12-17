#pragma once
#include <gtest/gtest.h>
#include <filesystem>
#include <cstdlib>
#include "DummyCompressor.h"

// The env variable for the program
static const char* MY_VAR = "DRIVE";

/*
BaseCommandTests is abstract class for all commands tests, his SetUp function clean the directory
and get the compressor and the path to the directory. Its also asserting the env variable exist
*/
class BaseCommandTests : public ::testing::Test {
protected:
    DummyCompressor comp;
    string dirPath;
public:
    // SetUp is function from Test class in gtest, its able the test to init things before running the tests.
    void SetUp() override {
        // Ensure env var exists
        const char* env = getenv(MY_VAR);
        ASSERT_NE(env, nullptr) << "Environment variable MY_VAR is not set!";
        dirPath = string(env);

        // Clean test directory before each test
        for (auto& entry : filesystem::directory_iterator(dirPath)) {
            if (entry.is_directory())  filesystem::remove_all(entry.path());
            else filesystem::remove(entry.path());
        }
    }
};