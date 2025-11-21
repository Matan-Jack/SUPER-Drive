#include "Utilities.h"

std::string Utilities::join(const std::vector<std::string>& vec) {
    std::string result;

    for (size_t i = 0; i < vec.size(); i++) {
        result += vec[i];
        if (i + 1 < vec.size()) {
            result += " ";
        }
    }

    return result;
}
