#ifndef RLECompressor
#define RLECompressor
#include "Icompressor.h"
#include <string>

// A class that implements the Icompressor interface- as a method(RLE) to compress text
class RLEcompressor : public Icompressor {
    public:
        std::string compress(const std::string& text) override;
        std::string decompress(const std::string& compressedText) override;
};
#endif