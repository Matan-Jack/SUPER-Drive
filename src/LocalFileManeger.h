#pragma once

#include <filesystem>
#include <shared_mutex>
#include "IFileManeger.h"

using namespace std; 
namespace fs = std::filesystem;
class LocalFileManeger final : public IFileManeger {
private:
    fs::path dirPath;
    shared_mutex mtx;
    static LocalFileManeger* instance;

    LocalFileManeger(string path) : dirPath(fs::path(path)) {}
    ~LocalFileManeger() override = default;

    // Helper method to recursively scan a directory and retrieve files and their content
    vector<pair<string, string>> scanDirectory(string path);
public:
    // Make sure there is only one file maneger
    LocalFileManeger(const LocalFileManeger&) = delete;
    LocalFileManeger& operator=(const LocalFileManeger&) = delete;
    LocalFileManeger(LocalFileManeger&&) noexcept = delete;

    static void setDirPath(string path);
    static LocalFileManeger* getInstance();
    virtual bool createFile(string name, string content) override;
    virtual bool createDirectory(string name) override;
    virtual bool fileExist(string name)  override;
    virtual string readFile(string name) override;
    virtual size_t writeToFile(string name, string content) override;
    virtual vector<pair<string, string>> getFiles() override;
    virtual bool removeFile(string name) override;
    virtual bool removeDirectory(string name) override;
    virtual bool changeFileName(string oldName, string newName) override;
};

