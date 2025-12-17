import sys
import socket
import struct

def recvall(sock, n):
    # Helper function to recv n bytes or return None if EOF is hit
    data = bytearray()
    while len(data) < n:
        packet = sock.recv(n - len(data))
        if not packet:
            return None
        data.extend(packet)
    return data

def recv_response(sock: socket.socket):
    # Read message length
    raw_msglen = recvall(sock, 4)
    if not raw_msglen:
        return None
    msglen = struct.unpack('>I', raw_msglen)[0]
    # Read the message data
    data = recvall(sock, msglen)
    if not data:
        return None
    return data.decode("utf-8", errors="replace")


def main() -> int:
    # Expect: program <server_ip> <port>
    if len(sys.argv) != 3:
        return 1
    # Server IP address
    server_ip = sys.argv[1]
    # Convert port to integer
    try:
        port = int(sys.argv[2])
    except ValueError:
        return 1
    # if the port is negative number
    if port <= 0:
        return 1
    # Create a TCP socket (AF_INET = IPv4, SOCK_STREAM = TCP)
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    # Attempt to connect to the server
    try:
        sock.connect((server_ip, port))
        # Read a full line from user, Send it to the server, Read one response line from the server and Print the response
        while True:
            # Read a line from keyboard input (stdin)
            line = sys.stdin.readline()
            if line == "":
                # EOF on stdin
                break
            # Ensure it ends with '\n'
            if not line.endswith("\n"):
                line = line + "\n"
            # Send the entire line to the server as UTF-8 bytes
            sock.sendall(line.encode("utf-8"))
            # Receive the response from the server
            response = recv_response(sock)
            if response is None:
                break
            # Print the response to standard output
            # Use sys.stdout.write to avoid adding an extra newline
            sys.stdout.write(response)
            sys.stdout.flush()

    finally:
        # Always close the socket (even if an exception occurred)
        sock.close()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
