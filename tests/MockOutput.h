#pragma once
#include "../src/IOutputDevice.h"
#include <string>
#include <vector>

/*
 * MockOutput is a mock implementation of the IOutputDevice interface,
 * designed for unit testing. It captures messages sent to it instead of
 * writing them to a real output like a socket or console.
 */
class MockOutput : public IOutputDevice {
private:
    std::vector<std::string> m_messages;

public:
    // Implements the interface by capturing the message.
    bool send(const std::string& msg) override {
        m_messages.push_back(msg);
        return true;
    }

    // --- Test Helper Methods ---

    // Retrieves the last message that was "sent" for verification in tests.
    std::string getLastMessage() const {
        return m_messages.empty() ? "" : m_messages.back();
    }

    // Clears stored messages to ensure test isolation.
    void clear() {
        m_messages.clear();
    }
};