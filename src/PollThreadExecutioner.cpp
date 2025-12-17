#include "PollThreadExecutioner.h"
using namespace std;

PollThreadExecutioner::PollThreadExecutioner(int threadCount)
    : threadCount(threadCount) {
        // Start the worker threads
    for (int i = 0; i < threadCount; ++i) thread(&PollThreadExecutioner::workerThread, this).detach();
}
void PollThreadExecutioner::executeImp(function<void()> task) {
    {
        // Lock the queue and add the task, at the end of the critical section, unlock the queue
        lock_guard<mutex> lock(queueMutex);
        taskQueue.push(task);
    }
    // Notify one worker thread that a new task is available
    condition.notify_one();
}
void PollThreadExecutioner::workerThread() {
    // Continuously poll for tasks and execute them
    while (true) {
        function<void()> task;
        {
            // Lock the queue to access tasks
            unique_lock<mutex> lock(queueMutex);
            // Wait until there is a task or stopFlag is set
            condition.wait(lock, [this] { return stopFlag || !taskQueue.empty(); });
            // If stopping and no tasks are left, exit the thread
            if (stopFlag && taskQueue.empty()) return;
            // Get the next task from the queue and remove it from the queue
            task = move(taskQueue.front());
            taskQueue.pop();
        }
        // Execute the task outside the critical section
        task();
    }
}

PollThreadExecutioner::~PollThreadExecutioner() {
        // Lock the queue and set the stop flag
    {
        lock_guard<mutex> lock(queueMutex);
        stopFlag = true;
    }
    // Notify all worker threads to wake up
    condition.notify_all();
    // Note: Since threads are detached, we cannot join them here.
    // In a real implementation, we would need to manage thread lifetimes more carefully.
}