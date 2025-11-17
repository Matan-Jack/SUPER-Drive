#ifndef DUMMYCOMPRESSOR_H
#define DUMMYCOMPRESSOR_H

#include "../src/ICompressor.h"

using namespace std;

/*
 DummyCompressor is a class that impelement ICompressorr abstract class.
 Created for testing ICommand classes without using real compressor.
 That class defined all in the header
*/
class DummyCompressor: public ICompressor {
    string compress(const string& txt) override {
        return txt;
    }
    string decompress(const string& txt) override {
        return txt;
    }
};

#endif