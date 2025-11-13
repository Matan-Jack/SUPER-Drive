#ifndef ICOMPRESSOR_H
#define ICOMPRESSOR_H
#include <string>

// A class that wiil use it as an interface
class Icompressor{
    // We will define the public methods so that the AddCommand, GetCommand and SearchCommand functions don't 
    // have to extend any class of compression (classes that will implement Iccompressor).
    // We are starting with RLE compression now, but we may use other compressions later,
    // and we want to be closed to changes but open to extensions.
    public:
        // Abstract functions- the implementation will be under the various compression types (starting with RLE- Maybe we'll expand later.)
        virtual std::string compress(const std::string& text) = 0;
        virtual std::string decompress(const std::string& compressedText) = 0;
};
#endif
