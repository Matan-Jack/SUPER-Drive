#ifndef RLECOMPRESSOR_H
#define RLECOMPRESSOR_H
#include "ICompressor.h"

// A class that implements the Icompressor interface- as a method(RLE) to compress text
class RLECompressor : public ICompressor {
    public:
        std::string compress(const std::string& text) override;
        std::string decompress(const std::string& compressedText) override;
};
#endif
