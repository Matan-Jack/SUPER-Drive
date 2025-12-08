#include "SimpleExecutioner.h"
#include <algorithm>
#include <chrono>

using namespace std;

SimpleExecutioner::SimpleExecutioner() : threadID(0), keepRunning(true) {
    // Start the janitor thread upon construction.
    // The janitor is responsible for cleaning up completed worker threads.
    janitor = thread(&SimpleExecutioner::janitorFunc, this);
}

SimpleExecutioner::~SimpleExecutioner() {    
    // Signal the janitor thread to stop its loop.
    keepRunning = false;
    
    // Notify the janitor to wake it from its waiting state.
    janitorCV.notify_one();
    // Wait for the janitor thread to finish its current work and exit.
    if (janitor.joinable()) janitor.join();

    // Perform a final cleanup of any threads that finished recently.
    {
        lock_guard<mutex> lock(threadMtx);
        joinAll();
    }
    // As a safeguard, join any remaining threads that might still be running.
    for (auto& [id, thread] : threadsMap) if (thread.joinable()) thread.join();
}

void SimpleExecutioner::joinAll() {
    // Process all thread IDs currently in the cleanup queue.
    while(!idQueue.empty()) {
        int id = idQueue.front(); idQueue.pop();

        // Find the thread in the map.
        auto it = threadsMap.find(id);
        if (it != threadsMap.end()) {
            // Join the thread to clean up its resources and then remove from the map.
            if (it->second.joinable()) it->second.join();
            threadsMap.erase(it);
        }
    }
}

void SimpleExecutioner::janitorFunc() {
    // Loop until the executioner is destructed.
    while (keepRunning) {
        unique_lock<mutex> lock(janitorMtx);
        
        // Wait for a signal from a finished worker thread or a timeout (e.g., 5 seconds).
        // This prevents the janitor from busy-waiting and consuming CPU.
        janitorCV.wait_for(lock, chrono::seconds(5));
        lock.unlock();

        // If shutting down, exit the loop immediately.
        if (!keepRunning) break;
        
        // Lock the thread data structures to safely perform cleanup.
        { 
            lock_guard<mutex> threadLock(threadMtx);
            // Join all threads that have finished their tasks.
            joinAll();
        } 
    }
}

void SimpleExecutioner::executeImp(function<void()> task) {
    // Generate a unique ID for the new thread.
    int id = ++threadID; 
    
    // Lock the mutex to ensure thread-safe access to the threads map.
    lock_guard<mutex> lock(threadMtx);
    
    // Create a new thread to run the task and add it to the map.
    threadsMap[id] = thread(&SimpleExecutioner::runWorker, this, task, id);
}

void SimpleExecutioner::runWorker(function<void()> task, int id) {
    // Execute the provided task.
    task();
    
    // Once the task is complete, lock to safely access shared resources.
    {
        lock_guard<mutex> lock(threadMtx);
        // Add this thread's ID to the queue for cleanup by the janitor.
        idQueue.push(id);
    }
    
    // Notify the janitor thread that there is a new thread to be cleaned up.
    janitorCV.notify_one();
}