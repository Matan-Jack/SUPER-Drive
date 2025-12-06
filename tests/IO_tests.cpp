#include <gtest/gtest.h>
#include <sys/socket.h>
#include <unistd.h>
#include <string>

#include "../src/SocketInput.h"
#include "../src/SocketOutput.h"

/*
 * Test Fixture for I/O tests.
 * It uses socketpair() to create a connected pair of sockets in memory,
 * allowing us to test socket I/O without real networking.
 */
class IOTests : public ::testing::Test {
protected:
    int client_sock;
    int server_sock;

    void SetUp() override {
        int sv[2]; // Socket vector for the pair
        // Create a Unix domain socket pair for testing
        ASSERT_EQ(socketpair(AF_UNIX, SOCK_STREAM, 0, sv), 0);
        client_sock = sv[0];
        server_sock = sv[1];
    }

    void TearDown() override {
        // Clean up by closing both sockets
        ::close(client_sock);
        ::close(server_sock);
    }
};

/*
 * Test 1: Verifies that SocketOutput sends a message and SocketInput receives it correctly.
 * This confirms the basic send/receive loop works as expected.
 */
TEST_F(IOTests, SendAndReceive_MessageIsTransmittedCorrectly) {
    // Arrange: Create I/O devices attached to opposite ends of the socket pair
    SocketOutput client_output(client_sock);
    SocketInput server_input(server_sock);

    std::string sent_message = "GET file.txt";
    std::string received_message;

    // Act
    bool sent_ok = client_output.send(sent_message);
    bool received_ok = server_input.receive(received_message);

    // Assert
    ASSERT_TRUE(sent_ok);
    ASSERT_TRUE(received_ok);
    // The test verifies that the message received is identical to the one sent,
    // proving that the I/O layer correctly added and removed the newline delimiter.
    EXPECT_EQ(sent_message, received_message);
}

/*
 * Test 2: Verifies that the protocol's newline handling is correct.
 * SocketOutput should add a '\n', and SocketInput should read up to it.
 */
TEST_F(IOTests, Protocol_NewlineIsHandled) {
    // Arrange
    SocketOutput server_output(server_sock);
    SocketInput client_input(client_sock);

    std::string response_from_server = "200 Ok\n\nfile content";
    std::string response_at_client;

    // Act
    server_output.send(response_from_server);
    client_input.receive(response_at_client); // This should read the first line

    // Assert
    // We only expect to read the first line because receive() stops at '\n'.
    // The full message sent was "200 Ok\n\nfile content\n".
    EXPECT_EQ(response_at_client, "200 Ok");
}