#include "LocalFileManeger.h"
#include <fstream>
#include <mutex>
#include <stdexcept>
#include <iostream>
#include <iterator>


using namespace std;
namespace fs = std::filesystem;

LocalFileManeger* LocalFileManeger::instance = nullptr;

void LocalFileManeger::setDirPath(string path) {
    // Warning! Do not set the dirpath if someone store the old instance pointer. Make sure you use that function safly.
    if (instance) delete instance;
    instance = new LocalFileManeger(path);
}
LocalFileManeger* LocalFileManeger::getInstance() {
    return instance; // Return pointer to the single instance
}
bool LocalFileManeger::createFile(string name, string content = "") {
    if (name.empty()) throw invalid_argument("LocalFileManeger: File name can't be empty");
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    // Check file
    fs::path fullPath = dirPath / name;
    if (!is_regular_file(fullPath)) throw invalid_argument("LocalFileManeger: No such file: " + name);
    // Open the file
    ofstream file(fullPath, ios::out);
    if (!file.is_open()) throw runtime_error("LocalFileManeger: Faild to open file: " + name);

    // Write the content to the file
    if (!content.empty()) file << content;
    return true; // No need to check return type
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
    std::ofstream file(fullPath, std::ios::app);
    if (!file.is_open()) throw runtime_error("LocalFileManeger: Faild to open file: " + name);

    // Write the content to the file
    file << content;

    return content.size();
}
vector<pair<string, string>> LocalFileManeger::getFiles() {
    // Lock the mutex with shared_lock for readers
    shared_lock<shared_mutex> lock(mtx);

    vector<pair<string, string>> files;
    for (auto& entry : fs::directory_iterator(dirPath)) {
        if (!entry.is_regular_file()) continue;
        // Get file name
        std::string filename = entry.path().filename().string();
        // Open file
        ifstream file(entry.path());
        if (!file.is_open()) {
            cerr << "LocalFileManeger: Faild to open " + filename;
            continue;
        }
        // Get all file content
        string content((istreambuf_iterator<char>(file)), istreambuf_iterator<char>());
        // Check for failure in reading
        if (file.fail() && !file.eof()) {
            cerr << "LocalFileManeger: Faild to read from file " + filename;
            continue;
        }
        files.push_back({filename, content});
    }
    return files;
}
bool LocalFileManeger::removeFile(string name) {
    // Lock the mutex with unique_lock for writers
    unique_lock<shared_mutex> lock(mtx);

    // Remove the file
    fs::path fullPath = dirPath / name;
    return fs::remove(fullPath);
}