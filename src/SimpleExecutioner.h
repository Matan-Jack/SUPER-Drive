#pragma once 
#include "IExecutioner.h"
#include <vector>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <queue>
#include <unordered_map>
#include <atomic>
#include <functional>

using namespace std;

class SimpleExecutioner : public IExecutioner {
public:
    SimpleExecutioner();
    ~SimpleExecutioner();
protected:
    // --- Shared Data (Protected by threadMtx) ---
    unordered_map<int, thread> threadsMap;
    queue<int> idQueue;
    
    // --- Synchronization ---
    thread janitor;
    mutex threadMtx;             // Guards threadsMap and idQueue
    atomic<bool> keepRunning;    // Safely replaces the standard bool flag
    atomic<int> threadID;        // Safely replaces the standard int counter

    std::mutex janitorMtx;            // Guards the condition variable
    std::condition_variable janitorCV; // Alarm clock for the janitor

    virtual void executeImp(function<void()> task) override;
    
    // Note: runWorker must be a non-static member function launched with 'this'
    void runWorker(function<void()> task, int id);
    
    void joinAll();
    
    void janitorFunc();
};