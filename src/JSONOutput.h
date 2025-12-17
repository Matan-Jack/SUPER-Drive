#pragma once
#include "IOutputDevice.h"
#include <nlohmann/json.hpp>
#include <sys/socket.h>
#include <unistd.h>
#include <sstream>
#include <iostream>
using namespace std;
using json = nlohmann::json;

/*
    This concrete implementation of IOutputDevice sends output data in JSON format over a socket.
    Each message is sent as a JSON object, ensuring structured data transmission.
    If using that class it must be joined with "install -y nlohmann-json3-dev" to the project dependencies.
*/

class JSONOutput : public IOutputDevice {
private:
    int sockfd; // Socket file descriptor for sending data
public:
    JSONOutput(int sockfd);
    /*
        Sends a message as a JSON object over the socket.
        The message is encapsulated in a JSON object with key "status" and key "message".
    */
    bool send(const string& msg) override {
        // Create a JSON message
        json j;
        // Parse the input message to separate status and message
        istringstream iss(msg);
        string status = "", message = "";
        // Read the status line
        getline(iss, status);
        // Read the rest as the message body if any
        if (!iss.fail() && !iss.eof()) message.assign(istreambuf_iterator<char>(iss), istreambuf_iterator<char>());
        // Assemble the JSON object
        j["status"] = status;
        j["message"] = message;
        // Convert JSON object to string
        string jsonString = j.dump();

        // Send the JSON string over the socket
        ssize_t totalSent = 0, n = jsonString.size();
        // Create a pointer to the data to send
        char* head = const_cast<char*>(jsonString.c_str());
        // Loop to ensure all data is sent
        while (totalSent < n) {
            // Send remaining data
            ssize_t bytesSent = ::send(sockfd, head + totalSent, jsonString.size() - totalSent, 0);
            if (bytesSent <= 0) {
                cerr << "JSONOutput: Failed to send data over socket." << endl;
                return false; // Sending failed
            }
            // Move the head pointer forward, and update totalSent
            head += bytesSent;
            totalSent += bytesSent;
        }
        return true;
    }
};