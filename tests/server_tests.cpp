#include <gtest/gtest.h>
#include <string>
#include <map>

#include "BaseCommandTests.h"       // Your fixture
#include "../src/App.h"
#include "mockInput.h"
#include "mockOutput.h"
#include "MockFileManager.h"
#include "../src/GetCommand.h"
#include "../src/AddCommand.h"
#include "../src/DeleteCommand.h"

using namespace std;

/*
 * This test verifies that the App class, which is the core command dispatcher,
 * correctly handles an unknown command.
 */
TEST_F(BaseCommandTests, App_UnknownCommand_Returns400) {
    // Arrange
    MockInput mockIn;
    MockOutput mockOut;
    MockFileManager mockFM;

    // Set the mock input to simulate a user typing an unknown command
    mockIn.setInput("UNKNOWNCOMMAND some args");

    // The App needs at least one valid command to be constructed
    map<string, ICommand*> commands;
    commands["GET"] = new GetCommand(&comp, &mockOut, &mockFM);

    // Act
    App app(commands, mockIn, mockOut);
    app.run(); // This will read the one line from mockIn and then exit the loop

    // Assert
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");

    // Cleanup
    delete commands["GET"];
}

/*
 * This test verifies that the App class correctly handles case-insensitive
 * command names, as required. "gEt" should be treated the same as "GET".
 */
TEST_F(BaseCommandTests, App_CaseInsensitiveCommand_DispatchesCorrectly) {
    // Arrange
    MockInput mockIn;
    MockOutput mockOut;
    MockFileManager mockFM;

    // Pre-populate the file manager with a file to get
    mockFM.createFile("myFile.txt", "test content");

    // Set the mock input to a mixed-case command
    mockIn.setInput("gEt myFile.txt");

    map<string, ICommand*> commands;
    commands["GET"] = new GetCommand(&comp, &mockOut, &mockFM);

    // Act
    App app(commands, mockIn, mockOut);
    app.run();

    // Assert
    // The output should be the content of the file, proving GetCommand was executed.
    EXPECT_EQ(mockOut.getLastMessage(), "200 Ok\n\ntest content");

    // Cleanup
    delete commands["GET"];
}

/*
 * This test simulates a user session with multiple commands to ensure
 * the App handles them sequentially.
 */
TEST_F(BaseCommandTests, App_MultipleCommands_ExecutesInSequence) {
    // Arrange
    MockInput mockIn;
    MockOutput mockOut;
    MockFileManager mockFM;

    // Simulate a user creating a file, then deleting it.
    mockIn.setMultiLineInput({
        "POST newFile.log data",
        "DELETE newFile.log"
    });

    map<string, ICommand*> commands;
    commands["POST"] = new AddCommand(&comp, &mockOut, &mockFM);
    commands["DELETE"] = new DeleteCommand(&comp, &mockOut, &mockFM);

    // Act
    App app(commands, mockIn, mockOut);
    app.run(); // This will process all lines from mockIn

    // Assert
    // The last message should be from the successful DELETE command.
    EXPECT_EQ(mockOut.getLastMessage(), "204 No Content");
    // The file should no longer exist in the mock file manager.
    EXPECT_FALSE(mockFM.fileExist("newFile.log"));

    // Cleanup
    delete commands["POST"];
    delete commands["DELETE"];
}

/*
 * This test checks that a command received without any arguments is
 * correctly dispatched, and the command itself handles the error.
 */
TEST_F(BaseCommandTests, App_CommandWithNoArguments_IsHandledByCommand) {
    // Arrange
    MockInput mockIn;
    MockOutput mockOut;
    MockFileManager mockFM;

    mockIn.setInput("GET"); // No filename provided

    map<string, ICommand*> commands;
    commands["GET"] = new GetCommand(&comp, &mockOut, &mockFM);

    // Act
    App app(commands, mockIn, mockOut);
    app.run();

    // Assert
    // GetCommand should identify the missing arg and return a 400 error.
    EXPECT_EQ(mockOut.getLastMessage(), "400 Bad Request");

    // Cleanup
    delete commands["GET"];
}