// SocketInput and SocketOutput both use a length-prefixed protocol.
// A message is framed with a 4-byte length prefix (uint32_t in network byte order)
// followed by the payload bytes.
//
// This allows for symmetric testing: data sent with SocketOutput
// can be read by SocketInput.
#include <gtest/gtest.h>
#include <sys/socket.h>
#include <unistd.h>
#include <string>
#include <cstdint>
#include <arpa/inet.h>   // For htonl and ntohl
#include "../src/SocketInput.h"
#include "../src/SocketOutput.h"

class IOTests : public ::testing::Test {
protected:
    int client_sock = -1;
    int server_sock = -1;
    void SetUp() override {
        int sv[2];
        ASSERT_EQ(::socketpair(AF_UNIX, SOCK_STREAM, 0, sv), 0);
        client_sock = sv[0];
        server_sock = sv[1];
    }
    void TearDown() override {
        if (client_sock != -1) ::close(client_sock);
        if (server_sock != -1) ::close(server_sock);
    }

    // Read exactly N bytes from a stream socket.
    static void readExact(int fd, void* buf, size_t n) {
        char* p = static_cast<char*>(buf);
        size_t got = 0;
        while (got < n) {
            ssize_t r = ::read(fd, p + got, n - got);
            ASSERT_GT(r, 0) << "Socket closed or read error while expecting more bytes";
            got += static_cast<size_t>(r);
        }
    }

    // Write the full buffer to a stream socket.
    static void writeAll(int fd, const std::string& s) {
        size_t sent = 0;
        while (sent < s.size()) {
            ssize_t n = ::write(fd, s.data() + sent, s.size() - sent);
            ASSERT_GT(n, 0) << "Socket closed or write error while sending bytes";
            sent += static_cast<size_t>(n);
        }
    }

    // Helper to write a length-prefixed message to a socket
    void writeLengthPrefixed(int fd, const std::string& s) {
        uint32_t len = s.length();
        uint32_t lenNet = htonl(len);
        // Use ASSERT_EQ to ensure the write call succeeds and writes the correct number of bytes.
        ASSERT_EQ(::write(fd, &lenNet, sizeof(lenNet)), (ssize_t)sizeof(lenNet));
        writeAll(fd, s);
    }
};

// --- SocketInput Tests ---

TEST_F(IOTests, SocketInput_ReadsLengthPrefixedMessage) {
    SocketInput in(server_sock);
    std::string msg = "GET file.txt\nwith\nnewlines";
    writeLengthPrefixed(client_sock, msg);
    std::string received;
    ASSERT_TRUE(in.receive(received));
    EXPECT_EQ(received, msg);
}

TEST_F(IOTests, SocketInput_CanReadTwoConsecutiveMessages) {
    SocketInput in(server_sock);
    std::string msg1 = "ONE";
    std::string msg2 = "TWO\nand a newline";
    writeLengthPrefixed(client_sock, msg1);
    writeLengthPrefixed(client_sock, msg2);
    std::string r1, r2;
    ASSERT_TRUE(in.receive(r1));
    ASSERT_TRUE(in.receive(r2));
    EXPECT_EQ(r1, msg1);
    EXPECT_EQ(r2, msg2);
}

TEST_F(IOTests, SocketInput_ReturnsFalseIfClosedMidPayload) {
    SocketInput in(server_sock);
    std::string msg = "A very long message that will be sent partially";
    uint32_t lenNet = htonl(msg.length());
    ASSERT_EQ(::write(client_sock, &lenNet, sizeof(lenNet)), (ssize_t)sizeof(lenNet));
    // Send only part of the payload
    ASSERT_EQ(::write(client_sock, msg.data(), msg.length() - 5), (ssize_t)msg.length() - 5);
    ::close(client_sock);
    client_sock = -1;
    std::string received;
    EXPECT_FALSE(in.receive(received));
}

TEST_F(IOTests, SocketInput_ReturnsFalseIfClosedMidLength) {
    SocketInput in(server_sock);
    uint32_t len = 100;
    uint32_t lenNet = htonl(len);
    // Send only part of the length prefix
    ASSERT_EQ(::write(client_sock, &lenNet, sizeof(lenNet) - 2), (ssize_t)sizeof(lenNet) - 2);
    ::close(client_sock);
    client_sock = -1;
    std::string received;
    EXPECT_FALSE(in.receive(received));
}

// --- SocketOutput Tests ---

TEST_F(IOTests, SocketOutput_SendsLengthPrefixAndPayload) {
    SocketOutput out(server_sock);
    std::string msg = "204 No Content\nwith newline";
    ASSERT_TRUE(out.send(msg));
    
    // Read the message back and verify
    uint32_t lenNet = 0;
    readExact(client_sock, &lenNet, sizeof(lenNet));
    uint32_t len = ntohl(lenNet);
    EXPECT_EQ(len, msg.size());
    
    std::string payload(len, '\0');
    readExact(client_sock, payload.data(), len);
    EXPECT_EQ(payload, msg);
}

TEST_F(IOTests, SocketOutput_TwoMessagesBackToBack_AreFramedCorrectly) {
    SocketOutput out(server_sock);
    std::string m1 = "first";
    std::string m2 = "second message\nwith newline";
    ASSERT_TRUE(out.send(m1));
    ASSERT_TRUE(out.send(m2));

    // Read and verify Frame 1
    uint32_t l1Net = 0;
    readExact(client_sock, &l1Net, 4);
    uint32_t l1 = ntohl(l1Net);
    std::string p1(l1, '\0');
    readExact(client_sock, p1.data(), l1);
    EXPECT_EQ(l1, m1.size());
    EXPECT_EQ(p1, m1);

    // Read and verify Frame 2
    uint32_t l2Net = 0;
    readExact(client_sock, &l2Net, 4);
    uint32_t l2 = ntohl(l2Net);
    std::string p2(l2, '\0');
    readExact(client_sock, p2.data(), l2);
    EXPECT_EQ(l2, m2.size());
    EXPECT_EQ(p2, m2);
}

// --- Symmetric Protocol Test ---

TEST_F(IOTests, SocketOutput_CanBeReadBy_SocketInput) {
    SocketInput in(server_sock);
    SocketOutput out(client_sock);

    std::string msg1 = "Hello, world!";
    std::string msg2 = "A message with\nmultiple\nlines.";

    ASSERT_TRUE(out.send(msg1));
    ASSERT_TRUE(out.send(msg2));

    std::string r1, r2;
    ASSERT_TRUE(in.receive(r1));
    ASSERT_TRUE(in.receive(r2));

    EXPECT_EQ(r1, msg1);
    EXPECT_EQ(r2, msg2);
}
