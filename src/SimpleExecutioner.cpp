#include "SimpleExecutioner.h"
#include <algorithm>
#include <chrono>

using namespace std;

// --- Constructor & Destructor ---

SimpleExecutioner::SimpleExecutioner() : threadID(0), keepRunning(true) {
    // ERROR 1 FIX: Must pass the 'this' pointer for non-static member functions
    janitor = thread(&SimpleExecutioner::janitorFunc, this);
}

SimpleExecutioner::~SimpleExecutioner() {    
    // Tell janitor to stop running (Atomic write)
    keepRunning = false;
    
    // Wake Janitor instantly to see the flag and join him
    janitorCV.notify_one();
    if (janitor.joinable()) janitor.join();

    // Final Sweep: Lock and join any remaining workers
    {
        lock_guard<mutex> lock(threadMtx);
        joinAll();
    }
    // Join the threads that might left
    // For debugging use id to identify
    for (auto& [id, thread] : threadsMap) if (thread.joinable()) thread.join();
}

void SimpleExecutioner::joinAll() {
    // The lock is held by the caller (janitorFunc or destructor).    
    while(!idQueue.empty()) {
        // Get the next thread to join
        int id = idQueue.front(); idQueue.pop();

        // Find next thread by id and join it
        auto it = threadsMap.find(id);
        if (it != threadsMap.end()) {
            if (it->second.joinable()) it->second.join(); // Do not block, thread finished
            threadsMap.erase(it);
        }
    }
}

// --- Thread Functions ---

void SimpleExecutioner::janitorFunc() {
    while (keepRunning) {
        // Waiting (Protected by janitorMtx)
        unique_lock<mutex> lock(janitorMtx);
        
        // Wait: Releases janitorMtx while sleeping, re-acquires upon waking.
        janitorCV.wait_for(lock, chrono::seconds(5));
        lock.unlock(); // Release control lock before acquiring data lock.

        if (!keepRunning) break; // Check flag after potential signal
        { 
            // Acquire the data lock (threadMtx) to modify the map/queue.
            lock_guard<mutex> threadLock(threadMtx);
            joinAll(); // threadLock releases threadMtx via RAII
        } 
    }
}

void SimpleExecutioner::executeImp(function<void()> task) {
    // Create new ID
    int id = ++threadID; 
    
    // CRITICAL: Lock needed to protect threadsMap insertion.
    lock_guard<mutex> lock(threadMtx);
    
    threadsMap[id] = thread(&SimpleExecutioner::runWorker, this, task, id);
}

void SimpleExecutioner::runWorker(function<void()> task, int id) {
    // The thread is now running within the context of SimpleExecutioner
    task();
    
    {
        lock_guard<mutex> lock(threadMtx);
        idQueue.push(id);
    }
    
    // Wake the Janitor up instantly
    janitorCV.notify_one();
}