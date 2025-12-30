#pragma once
#include "IExecutioner.h"
#include <thread>
#include <queue>
#include <mutex>
#include <condition_variable>
#include <atomic>
using namespace std;

/*
    This concrete implementation of IExecutioner uses a pool of threads to execute tasks.
    Tasks are queued and worker threads pick them up for execution.
*/
class PollThreadExecutioner : public IExecutioner {
protected:
    // Number of threads in the pool
    int threadCount;
    //  Queue to hold tasks
    queue<function<void()>> taskQueue;
    // Mutex and condition variable for thread synchronization
    mutex queueMutex;
    condition_variable condition;
    // Boolean flag to stop threads
    atomic<bool> stopFlag = false;
    // Function to execute the task by adding it to the queue
    virtual void executeImp(function<void()> task) override;


    /*
        Worker thread function that continuously polls for tasks and executes them.
        When stopFlag is set to true, the thread will exit.
        The worker threead will wait on the condition variable when there are no tasks.
    */
    void workerThread();
public:
    PollThreadExecutioner(int threadCount = 1);
    /*
        Destructor to clean up threads and resources.
        Sets the stopFlag to true, notifies all worker threads, and joins them.
    */
    ~PollThreadExecutioner() override;
};