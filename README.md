# Drive_Server
Google Drive server project for Full-Stack Course

That's the uml of the project so far

![umlScreenshoot](https://github.com/user-attachments/assets/692a0a17-382c-4d8b-bc14-a7da26c7728a)

## Overview

Drive Server is a C++ application that simulates a simple file server.
It supports the following operations:

Adding files (with compression)

Getting files back (with decompression)

Searching for substrings inside all stored files

The application uses a pluggable compressor (ICompressor interface), supports multiple commands, and includes a complete suite of unit tests using GoogleTest.

Docker support is included for compiling and running both the program and the tests in an isolated environment.

## Project Structure
```
Drive_Server/
│
├── src/                    # Source code (CPP + headers)
│   ├── AddCommand.cpp
│   ├── AddCommand.h
│   ├── App.cpp
│   ├── App.h
│   ├── GetCommand.cpp
│   ├── GetCommand.h
│   ├── ICompressor.h
│   ├── ICommad.h
│   ├── main.cpp
│   ├── RLECompressor.cpp
│   ├── RLECompressor.h
│   ├── SearchCommand.cpp
│   ├── SearchCommand.h
│   ├── Utilities.cpp
│   └── Utilities.h
│
├── tests/                 # GoogleTest test suite
│   ├── BaseCommandTests.h
│   ├── DummyCompressor.h
│   ├── test_add_command.cpp
│   ├── test_get_command.cpp
│   ├── test_RLE.cpp
│   └── test_search_command.cpp
│
├── CMakeLists.txt
├── Dockerfile.program     # Dockerfile for running the actual program
├── Dockerfile.tests       # Dockerfile for compiling & running tests
├── Drive_Project.uml
└── README.md              # (this file)
```

## Running Tests with Docker

The project includes a dedicated Dockerfile to compile and run all GoogleTests.

### Build tests:
```
docker build -f Dockerfile.tests -t all_tests .
```
### Example build: 

<img width="1000" height="400" alt="Screenshot 2025-11-21 172947" src="https://github.com/user-attachments/assets/4e590ce5-9159-408f-bc72-d524d3c73d2d" />

### Run tests:
```
docker run --rm all_tests
```
### Example output: 
```
[==========] Running 5 tests from 1 test suite.
[ RUN      ] SearchCommandTests.CheckOutput
[       OK ] SearchCommandTests.CheckOutput (2 ms)
[ RUN      ] SearchCommandTests.PatternNotFound
[       OK ] SearchCommandTests.PatternNotFound (1 ms)
[ RUN      ] AddCommandTests.BasicAdd
[       OK ] AddCommandTests.BasicAdd (1 ms)
[ RUN      ] GetCommandTests.GetExisting
[       OK ] GetCommandTests.GetExisting (1 ms)
[ RUN      ] RLETests.BasicRLE
[       OK ] RLETests.BasicRLE (1 ms)
[==========] 5 tests ran.
[  PASSED  ] All tests passed!
```
<img width="395" height="494" alt="Screenshot 2025-11-21 170921" src="https://github.com/user-attachments/assets/2c386a00-ea99-415b-b033-40f29fe27662" />

## Running the Program with Docker

The program itself is built and executed using Dockerfile.program.

### Build the program:
```
docker build -f Dockerfile.program -t drive .
```
### Example build: 
<img width="700" height="400" alt="Screenshot 2025-11-21 171945" src="https://github.com/user-attachments/assets/41ea8656-cbb9-45a7-969a-07848f5ba77e" />

### Run the program (interactive):
```
docker run -it drive 
```
the -it flag allows interactive input from the terminal.

### Example Program Execution
Run:
```
docker run -it drive 
```
Example session: 
```
> add file1.txt HelloWorld

> add notes.txt AABBCCDD

> search AA
notes.txt

> get file1.txt
HelloWorld
```
<img width="658" height="205" alt="Screenshot 2025-11-21 172542" src="https://github.com/user-attachments/assets/c33d1c06-f040-4fd7-8675-800484009bd5" />

## Environment Variable: DRIVE

The application uses an environment variable DRIVE to determine the directory where files are stored.

Inside the Dockerfiles this variable is automatically set:
```
ENV DRIVE=/tmp/drive
```
If running locally (outside Docker):
```
export DRIVE=/home/user/drive
```
## Compiling Locally:
If you want to compile locally:
```
g++ -std=c++17 src/*.cpp -o DriveServer
```
Run: 
```
./DriveServer
```
## Key Components
### Commands

AddCommand – writes compressed content into a file

GetCommand – returns decompressed file content

SearchCommand – searches all files under DRIVE for a substring

### Compression

RLECompressor – simple Run-Length Encoding compressor

ICompressor – interface-based design makes the system extensible


