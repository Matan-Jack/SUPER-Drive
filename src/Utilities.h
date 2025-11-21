#ifndef UTILITIES_H
#define UTILITIES_H

#include <string>
#include <vector>

class Utilities {
public:
    static std::string join(const std::vector<std::string>& vec);
            // Helper function: splits a line into whitespace separated tokens
    static std::vector<std::string> getToken(const std::string& command);
    static std::string removeLeading(const std::string& command, const std::string& name);
};

#endif
