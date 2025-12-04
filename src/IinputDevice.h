#ifndef IINPUTDEVICE_H
#define IINPUTDEVICE_H
#include <string>
class IInputDevice {
public:
    virtual ~IInputDevice() = default;
    // Reads one full line (terminated by '\n') from the input stream.
    // Returns false if the input source is closed or an error occurred.
    virtual bool receive(std::string& msg) = 0;
};
#endif
