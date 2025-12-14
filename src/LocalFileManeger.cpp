#include "LocalFileManeger.h"
#include <fstream>
#include <mutex>
#include <stdexcept>
#include <iostream>
#include <iterator>


using namespace std;
namespace fs = filesystem;

LocalFileManeger* LocalFileManeger::instance = nullptr;

// FIXME: make methoed safe
void LocalFileManeger::setDirPath(string path) {
    // Warning! That function isnt thread-safe. Only main thread should use it.
    if (!instance) instance = new LocalFileManeger(path);
    else instance->dirPath = fs::path(path);
}
LocalFileManeger* LocalFileManeger::getInstance() {
    return instance; // Return pointer to the single instance
}
bool LocalFileManeger::createFile(string name, string content = "") {
    if (name.empty()) throw invalid_argument("LocalFileManeger: File name can't be empty");
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    // Open the file for writing, creating it if it doesn't exist
    fs::path fullPath = dirPath / name;
    // Ensure the parent directory exists. Add if creating nested directories are allowed in creation of files.
    // fs::create_directories(fullPath.parent_path());

    // Open the file in write mode, which will create or overwrite the file
    ofstream file(fullPath, ios::out);

    // Check if the file was opened successfully
    if (!file.is_open()) throw runtime_error("LocalFileManeger: Faild to open file: " + name);

    // Write the content to the file
    if (!content.empty()) file << content;
    return true;
}
bool LocalFileManeger::createDirectory(string name) {
    if (name.empty()) throw invalid_argument("LocalFileManeger: Directory name can't be empty");
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    fs::path dirToCreate = dirPath / name;
    // Create the directory (and any necessary parent directories)
    return fs::create_directories(dirToCreate);
}
bool LocalFileManeger::fileExist(string name) {
    // Lock the mutex with shared_lock for readers
    shared_lock<shared_mutex> lock(mtx);

    fs::path fullPath = dirPath / name;
    return is_regular_file(fullPath);
}
string LocalFileManeger::readFile(string name) {
    // Lock the mutex with shared_lock for readers
    if (name.empty()) throw invalid_argument("LocalFileManeger: File name can't be empty");
    shared_lock<shared_mutex> lock(mtx);

    fs::path fullPath = dirPath / name;
    if (!is_regular_file(fullPath)) throw invalid_argument("LocalFileManeger: No such file: " + name);

    ifstream file(fullPath);
    if (!file.is_open()) throw runtime_error("LocalFileManeger: Faild to open file: " + name + " for reading.");


    // Create a string using two stream iterators.
    // istreambuf_iterator<char>(file) points to the start of the file's buffer.
    // istreambuf_iterator<char>(), which represents the end-of-stream (EOF) sentinel.
    string content((istreambuf_iterator<char>(file)), istreambuf_iterator<char>());
    // Check for failure in reading
    if (file.fail() && !file.eof()) throw runtime_error("LocalFileManeger: Reading error encountered while reading: " + name);

    return content;
}
size_t LocalFileManeger::writeToFile(string name, string content) {
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    // Make sure the file exist
    fs::path fullPath = dirPath / name;
    if (!is_regular_file(fullPath)) throw invalid_argument("LocalFileManeger: No such file: " + name);

    // Open in appeand mode, avoid clearing the file
    ofstream file(fullPath, ios::app);
    if (!file.is_open()) throw runtime_error("LocalFileManeger: Faild to open file: " + name);

    // Write the content to the file
    file << content;

    return content.size();
}
vector<pair<string, string>> LocalFileManeger::scanDirectory(string path) {
    vector<pair<string, string>> files;
    for (auto& entry : fs::directory_iterator(path)) {
        if (entry.is_regular_file()) {
            // Get file name
            string filename = entry.path().filename().string();
            // Open file
            ifstream file(entry.path());
            if (!file.is_open()) {
                cerr << "LocalFileManeger: Faild to open " + entry.path().string();
                continue;
            }
            // Get all file content
            string content((istreambuf_iterator<char>(file)), istreambuf_iterator<char>());
            // Check for failure in reading
            if (file.fail() && !file.eof()) {
                cerr << "LocalFileManeger: Faild to read from file " + entry.path().string();
                continue;
            }
            files.push_back({filename, content});
        } else if (entry.is_directory()) {
            // Recursively scan subdirectory
            vector<pair<string, string>> subFiles = scanDirectory(entry.path().string());
            files.insert(files.end(), subFiles.begin(), subFiles.end());
        }
    }
    return files;
}
vector<pair<string, string>> LocalFileManeger::getFiles() {
    // Lock the mutex with shared_lock for readers
    shared_lock<shared_mutex> lock(mtx);
    vector<pair<string, string>> files = scanDirectory(dirPath.string());
    return files;
}
bool LocalFileManeger::removeFile(string name) {
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    // Remove the file
    fs::path fullPath = dirPath / name;
    return fs::remove(fullPath);
}
bool LocalFileManeger::removeDirectory(string name) {
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    fs::path dirToRemove = dirPath / name;
    if (!is_directory(dirToRemove)) throw invalid_argument("LocalFileManeger: No such directory: " + name);

    // Remove the directory and its contents, return true if any files were removed
    return fs::remove_all(dirToRemove) > 0;
}
bool LocalFileManeger::changeFileName(string oldName, string newName) {
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    fs::path oldPath = dirPath / oldName;
    fs::path newPath = dirPath / newName;
    // Validate paths
    if (!fs::is_regular_file(oldPath) && !fs::is_directory(oldPath))
        throw invalid_argument("LocalFileManeger: No such file: " + oldName);
    if (fs::is_regular_file(newPath) || fs::is_directory(newPath))
        throw invalid_argument("LocalFileManeger: File already exists: " + newName);

    fs::rename(oldPath, newPath);
    return true;
}