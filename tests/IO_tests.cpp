//SocketInput is used for- incoming client requests:
//It is LINE-BASED: reads bytes until '\n' and returns the line WITHOUT '\n'.
//SocketOutput is used for- outgoing server responses:
//It is LENGTH-PREFIXED: sends 4 bytes (uint32_t, network byte order) that
//represent the payload size, then sends the payload bytes.
//It also ensures the payload ends with '\n' (adds it if missing).
//
// Therefore, we DO NOT test "SocketOutput -> SocketInput" together.
// They implement different directions and different protocols.
#include <gtest/gtest.h>
#include <sys/socket.h>
#include <unistd.h>
#include <string>
#include <cstdint>
#include <arpa/inet.h>   // ntohl
#include "../src/SocketInput.h"
#include "../src/SocketOutput.h"
class IOTests : public ::testing::Test {
protected:
    int client_sock = -1;
    int server_sock = -1;
    void SetUp() override {
        // socketpair creates 2 connected sockets in memory (no real networking).
        // Anything written on one side can be read from the other side.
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
    // TCP/stream sockets may return partial reads, so we loop until we have all bytes.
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
    // write() may write only part of the buffer; we loop until done.
    static void writeAll(int fd, const std::string& s) {
        size_t sent = 0;
        while (sent < s.size()) {
            ssize_t n = ::write(fd, s.data() + sent, s.size() - sent);
            ASSERT_GT(n, 0) << "Socket closed or write error while sending bytes";
            sent += static_cast<size_t>(n);
        }
    }
};
/*
 * Test 1: SocketInput reads one request line until '\n' and strips the newline.
 * - Our server reads incoming requests line by line.
 * - The request boundary is '\n', and '\n' should not be included in the returned string.
 */
TEST_F(IOTests, SocketInput_ReadsLineUntilNewline_StripsNewline) {
    SocketInput in(server_sock);
    // Simulate client request with RAW write (line based protocol):
    writeAll(client_sock, "GET file.txt\n");
    std::string received;
    ASSERT_TRUE(in.receive(received));
    EXPECT_EQ(received, "GET file.txt");
}
/*
 * Test 2: SocketInput can read multiple consecutive lines.
 * - Real clients can send multiple requests back to back.
 * - The socket buffer may contain more than one line at a time.
 * - We must ensure receive() consumes exactly one line per call.
 */
TEST_F(IOTests, SocketInput_CanReadTwoConsecutiveLines) {
    SocketInput in(server_sock);
    // Two requests in one write:
    writeAll(client_sock, "ONE\nTWO\n");
    std::string r1, r2;
    ASSERT_TRUE(in.receive(r1));
    ASSERT_TRUE(in.receive(r2));
    EXPECT_EQ(r1, "ONE");
    EXPECT_EQ(r2, "TWO");
}
/*
 * Test 3: SocketInput returns false if the peer closes before a newline arrives.
 * - If a client disconnects mid line, our input layer should fail gracefully.
 * - It must not hang forever waiting for '\n'.
 */
TEST_F(IOTests, SocketInput_ReturnsFalseIfClosedBeforeNewline) {
    SocketInput in(server_sock);
    // Send partial data WITHOUT '\n':
    writeAll(client_sock, "PARTIAL");
    // Close the client side to simulate disconnect:
    ::close(client_sock);
    client_sock = -1; // prevent double close in TearDown
    std::string received;
    EXPECT_FALSE(in.receive(received));
}
/*
 * Helper: Build the exact payload that SocketOutput should send:
 * - Ensures trailing '\n' (SocketOutput guarantees it).
 */
static std::string ensureNewline(std::string s) {
    if (s.empty() || s.back() != '\n') s.push_back('\n');
    return s;
}
/*
 * Test 4: SocketOutput sends:
 * [4-byte length prefix in network byte order] + [payload bytes]
 * and ensures the payload ends with '\n'.
 * - Clients rely on the 4-byte prefix to know how many bytes to read.
 * - The prefix must match the payload size exactly.
 */
TEST_F(IOTests, SocketOutput_SendsLengthPrefixAndEnsuresNewline) {
    SocketOutput out(server_sock);
    std::string msg = "204 No Content";  // send() will append '\n'
    ASSERT_TRUE(out.send(msg));
    // Read the 4-byte length prefix (network order)
    uint32_t lenNet = 0;
    readExact(client_sock, &lenNet, sizeof(lenNet));
    uint32_t len = ntohl(lenNet);
    // Determine expected payload (what SocketOutput should have sent)
    std::string expectedPayload = ensureNewline(msg);
    EXPECT_EQ(len, expectedPayload.size());
    // Read the payload itself
    std::string payload(len, '\0');
    readExact(client_sock, payload.data(), len);
    EXPECT_EQ(payload, expectedPayload);
}
/*
 * Test 5: SocketOutput must NOT add an extra newline if the message already ends with '\n'.
 * - Prevents accidental double-newline ("OK\n\n") that could break clients
 *   or introduce unexpected formatting.
 */
TEST_F(IOTests, SocketOutput_DoesNotDuplicateNewline) {
    SocketOutput out(server_sock);
    std::string msg = "OK\n";  // already ends with newline
    ASSERT_TRUE(out.send(msg));
    uint32_t lenNet = 0;
    readExact(client_sock, &lenNet, 4);
    uint32_t len = ntohl(lenNet);
    EXPECT_EQ(len, msg.size());
    std::string payload(len, '\0');
    readExact(client_sock, payload.data(), len);
    EXPECT_EQ(payload, msg);
}
/*
 * Test 6: Two responses back to back are correctly framed.
 * - Stream sockets are a continuous byte stream.
 * - The receiver must parse [len][payload][len][payload] without mixing frames.
 * - This test ensures SocketOutput produces correct framing for consecutive sends.
 */
TEST_F(IOTests, SocketOutput_TwoMessagesBackToBack_AreFramedCorrectly) {
    SocketOutput out(server_sock);
    std::string m1 = "first";
    std::string m2 = "second message\nwith newline";
    ASSERT_TRUE(out.send(m1));
    ASSERT_TRUE(out.send(m2));
    //Frame 1
    uint32_t l1Net = 0;
    readExact(client_sock, &l1Net, 4);
    uint32_t l1 = ntohl(l1Net);
    std::string p1(l1, '\0');
    readExact(client_sock, p1.data(), l1);
    //Frame 2
    uint32_t l2Net = 0;
    readExact(client_sock, &l2Net, 4);
    uint32_t l2 = ntohl(l2Net);
    std::string p2(l2, '\0');
    readExact(client_sock, p2.data(), l2);
    // Expected payloads (SocketOutput ensures trailing '\n')
    std::string e1 = ensureNewline(m1);
    std::string e2 = ensureNewline(m2);
    EXPECT_EQ(p1, e1);
    EXPECT_EQ(p2, e2);
}
