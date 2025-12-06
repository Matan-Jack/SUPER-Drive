#pragma once
#include "../src/ICompressor.h"

using namespace std;

/*
 DummyCompressor is a class that impelement ICompressorr abstract class.
 Created for testing ICommand classes without using real compressor.
 That class defined in the header because it have no real implementation
*/
class DummyCompressor: public ICompressor {
    public:
    string compress(const string& txt) override {
        return txt;
    }
    string decompress(const string& txt) override {
        return txt;
    }
};

