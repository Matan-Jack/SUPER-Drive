#pragma once
#include "IFileManeger.h"
#include <unordered_map>
#include <stdexcept>

using namespace std;
class MockFileManager : public IFileManeger {
private:
    unordered_map<string, string> files;

public:
    // create new file
    bool createFile(string name, string content) override {
        if (name.empty()) return false;
        if (files.count(name)) return false;
        files[name] = content;
        return true;
    }

    // check existence
    bool fileExist(std::string name) override {
        return files.count(name);
    }

    // read
    string readFile(string name) override {
        if (!files.count(name))
            throw runtime_error("NOT_FOUND");

        string content = files[name];
        if (content.empty())
            throw runtime_error("EMPTY_FILE");

        return content;
    }

    // write (overwrite)
    size_t writeToFile(string name, string content) override {
        if (!files.count(name))
            return 0;
        files[name] = content;
        return content.size();
    }

    // list all files
    vector<pair<string, string>> getFiles() override {
        vector<pair<string, string>> v;
        for (auto& p : files)
            v.push_back({p.first, p.second});
        return v;
    }

    // helper for tests
    void clear() { files.clear(); }
};
