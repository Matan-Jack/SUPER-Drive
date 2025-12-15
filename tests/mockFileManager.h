#pragma once
#include "../src/IFileManeger.h"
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
    // create new file 
    bool createFile(string name, string content) override {
        if (name.empty()) throw invalid_argument("File name can't be empty");

        // Use emplace to attempt insertion and get a result back.
        auto [it, inserted] = m_files.emplace(name, content);
        if (!inserted) throw invalid_argument("file already exists");
        return inserted;
    }

    // check existence 
    bool fileExist(string name) override {
        return m_files.count(name);
    }

    // read 
    string readFile(string name) override {
        if (name.empty()) throw invalid_argument("File name can't be empty");

        try {
            // If the file exists, return its content.
            return m_files.at(name);
        } catch (const out_of_range& e) {
            // If the file does not exist, .at() throws, and we convert it to the expected exception.
            throw invalid_argument("No such file: " + name);
        }
    }

    // write (overwrite) - signature changed to pass-by-value
    size_t writeToFile(string name, string content) override {
        if (name.empty()) throw invalid_argument("File name can't be empty");

        if (!m_files.count(name)) { // Throws if file doesn't exist, like the real one.
            throw invalid_argument("No such file: " + name);
        }
        m_files[name] += content; // Appends content
        return content.size();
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

    bool removeFile(string name) override {
        if (!m_files.count(name)) return false;
        m_files.erase(name);
        return true;
    }
    
    // changing name of file - override
    bool changeFileName(string oldName, string newName) override {
        if (oldName.empty() || newName.empty())
            throw invalid_argument("File name can't be empty");
        if (!m_files.count(oldName))
            throw invalid_argument("No such file: " + oldName);
        if (m_files.count(newName))
            throw invalid_argument("file already exists");
        m_files[newName] = m_files.at(oldName);
        m_files.erase(oldName);
        return true;
    }

};
