#pragma once
#include "IFileManeger.h"
#include <unordered_map>
#include <string>
#include <vector>
#include <stdexcept>
#include <utility>

using namespace std;
class MockFileManager : public IFileManeger {
private:
    unordered_map<string, string> m_files;

public:
    // create new file - signature changed to pass-by-value
    bool createFile(string name, string content) override {
        if (name.empty()) {
            return false;
        }
        // Use emplace for efficiency and to make the intent clear.
        // It avoids creating a temporary pair and only constructs in place.
        auto [it, inserted] = m_files.emplace(std::move(name), std::move(content));
        return inserted;
    }

    // check existence - signature changed to pass-by-value
    bool fileExist(string name) override {
        return m_files.count(name);
    }

    // read - signature changed to pass-by-value
    string readFile(string name) override {
        try {
            const string& content = m_files.at(name);
            if (content.empty()) {
                throw runtime_error("EMPTY_FILE");
            }
            return content;
        } catch (const out_of_range& e) {
            throw runtime_error("NOT_FOUND");
        }
    }

    // write (overwrite) - signature changed to pass-by-value
    size_t writeToFile(string name, string content) override {
        auto it = m_files.find(name);
        if (it == m_files.end()) {
            return 0;
        }
        const auto content_size = content.size();
        it->second = std::move(content);
        return content_size;
    }

    // list all files
    vector<pair<string, string>> getFiles() override {
        vector<pair<string, string>> v;
        v.reserve(m_files.size()); // Pre-allocate memory
        for (const auto& p : m_files) {
            v.push_back(p);
        }
        return v;
    }

    // helper for tests
    void clear() { m_files.clear(); }
};
