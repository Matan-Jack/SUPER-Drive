#include "SimpleExecutioner.h"
#include <algorithm>
#include <chrono>

using namespace std;

SimpleExecutioner::SimpleExecutioner() : threadID(0), keepRunning(true) {
    janitor = thread(&SimpleExecutioner::janitorFunc, this);
}

SimpleExecutioner::~SimpleExecutioner() {    
    keepRunning = false;
    
    janitorCV.notify_one();
    if (janitor.joinable()) janitor.join();

    {
        lock_guard<mutex> lock(threadMtx);
        joinAll();
    }
    for (auto& [id, thread] : threadsMap) if (thread.joinable()) thread.join();
}

void SimpleExecutioner::joinAll() {
    while(!idQueue.empty()) {
        int id = idQueue.front(); idQueue.pop();

        auto it = threadsMap.find(id);
        if (it != threadsMap.end()) {
            if (it->second.joinable()) it->second.join();
            threadsMap.erase(it);
        }
    }
}

void SimpleExecutioner::janitorFunc() {
    while (keepRunning) {
        unique_lock<mutex> lock(janitorMtx);
        
        janitorCV.wait_for(lock, chrono::seconds(5));
        lock.unlock();

        if (!keepRunning) break;
        { 
            lock_guard<mutex> threadLock(threadMtx);
            joinAll();
        } 
    }
}

void SimpleExecutioner::executeImp(function<void()> task) {
    int id = ++threadID; 
    
    lock_guard<mutex> lock(threadMtx);
    
    threadsMap[id] = thread(&SimpleExecutioner::runWorker, this, task, id);
}

void SimpleExecutioner::runWorker(function<void()> task, int id) {
    task();
    
    {
        lock_guard<mutex> lock(threadMtx);
        idQueue.push(id);
    }
    
    janitorCV.notify_one();
}