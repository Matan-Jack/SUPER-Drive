cmake_minimum_required(VERSION 3.14)
project(MyProject)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# === GoogleTest setup ===
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/heads/main.zip
)
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

enable_testing()

# === Collect all source files in src/ ===
file(GLOB SRC_FILES "src/*.cpp")

# === Collect all test files in tests/ ===
file(GLOB TEST_FILES "tests/*.cpp")

# === Exclude main.cpp if it exists in src/ ===
list(FILTER SRC_FILES EXCLUDE REGEX ".*main.cpp")

# === Create test executable ===
add_executable(all_tests ${SRC_FILES} ${TEST_FILES})

# === Link with gtest ===
target_link_libraries(all_tests GTest::gtest_main)

# === Discover tests ===
include(GoogleTest)
gtest_discover_tests(all_tests)
