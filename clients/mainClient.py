import sys
import socket
import select

def recv_response(sock: socket.socket):
    data = bytearray()

    # First blocking read: get at least something
    chunk = sock.recv(4096)
    if not chunk:
        return None  # connection closed
    data.extend(chunk)

    # Now read until no data is immediately available
    while True:
        # Check if more data is waiting (0 timeout = non-blocking)
        r, _, _ = select.select([sock], [], [], 0)
        if not r:
            break  # no more data available now

        chunk = sock.recv(4096)
        if not chunk:
            break  # closed or nothing left
        data.extend(chunk)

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
            # Receive exactly ONE line from the server
            response = recv_response(sock)
            if response is None:
                break
            # Print the response to standard output
            print(response)

    finally:
        # Always close the socket (even if an exception occurred)
        sock.close()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
