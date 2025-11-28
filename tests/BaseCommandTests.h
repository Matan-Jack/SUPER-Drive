#pragma once
#include <gtest/gtest.h>         // For TEST_F, ASSERT_*, EXPECT_*
#include <filesystem>            // For file operations
#include <cstdlib>               // For getenv()
#include "DummyCompressor.h"     // DummyCompressor used in tests

static const char* MY_VAR = "DRIVE";
class BaseCommandTests : public ::testing::Test {
protected:
    DummyCompressor comp;
    string dirPath;
public:
    void SetUp() override {
        // Ensure env var exists
        const char* env = getenv(MY_VAR);
        ASSERT_NE(env, nullptr) << "Environment variable MY_VAR is not set!";
        dirPath = string(env);

        // Clean test directory before each test
        for (auto& entry : filesystem::directory_iterator(dirPath)) {
            filesystem::remove(entry.path());
        }
    }
};