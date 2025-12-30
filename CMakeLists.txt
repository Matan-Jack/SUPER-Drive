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

# Add include directories
include_directories(src/cpp)
include_directories(tests)

# === Create a static library from the application sources ===
file(GLOB APP_SRC_FILES "src/cpp/*.cpp")
list(FILTER APP_SRC_FILES EXCLUDE REGEX ".*main.cpp")
add_library(drive_lib STATIC ${APP_SRC_FILES})

# === Create the gtest executable ===
file(GLOB_RECURSE GTEST_FILES "tests/*.cpp")
list(FILTER GTEST_FILES EXCLUDE REGEX ".*/oldImplementation/.*")
add_executable(all_tests ${GTEST_FILES})
target_link_libraries(all_tests drive_lib GTest::gtest_main)
include(GoogleTest)
gtest_discover_tests(all_tests)


