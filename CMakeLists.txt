cmake_minimum_required(VERSION 3.14)
project(RLE_Tests)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# === GoogleTest setup ===
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/heads/main.zip
)
# Prevent GoogleTest from overriding our compiler/linker settings
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

enable_testing()

# === Create test executable ===
add_executable(rle_tests
    RLECompressor.cpp
    tests/test_RLE.cpp
)

# === Link with gtest and pthread ===
target_link_libraries(rle_tests
    GTest::gtest_main
)

# === Tell CTest to discover tests ===
include(GoogleTest)
gtest_discover_tests(rle_tests)
