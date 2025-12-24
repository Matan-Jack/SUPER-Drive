#pragma once
#include "../src/IInputDevice.h"
#include <string>
#include <queue>

/*
 * MockInput is a mock implementation of the IInputDevice interface,
 * designed for unit testing. It simulates a stream of input lines
 * that can be set programmatically.
 */
class MockInput : public IInputDevice {
private:
    std::queue<std::string> m_lines;

public:
    // Sets a single line of input to be "received".
    void setInput(const std::string& line) {
        m_lines.push(line);
    }

    // Sets multiple lines of input to be "received".
    void setMultiLineInput(const std::vector<std::string>& lines) {
        for (const auto& line : lines) {
            m_lines.push(line);
        }
    }

    // Implements the receive method. It pulls the next line from the queue.
    // Returns false when the queue is empty, simulating end-of-stream.
    bool receive(std::string& msg) override {
        if (m_lines.empty()) return false;
        msg = m_lines.front();
        m_lines.pop();
        return true;
    }
};
