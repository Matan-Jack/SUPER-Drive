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

// Note: This calss very complicated so I added a detailed docstring explaining its architecture and workflow.


/**
 * @class SimpleExecutioner
 * @brief Manages a pool of threads to execute tasks asynchronously.
 *
 * This class implements the IExecutioner interface to provide a simple yet powerful
 * mechanism for offloading function calls to worker threads. It abstracts away the

 * complexities of thread lifecycle management, including creation, monitoring, and cleanup.
 *
 * @b Architecture @b
 * The architecture revolves around three main components:
 * 1.  @b Worker @b @b Threads: Dynamically created to run tasks submitted via `execute()`. Each worker
 *     is tracked in the `threadsMap`.
 * 2.  @b Janitor @b @b Thread: A background thread responsible for cleaning up finished worker threads.
 *     It periodically wakes up to join any completed threads, preventing resource leaks.
 * 3.  @b Command @b @b Queue: A queue (`idQueue`) that holds the IDs of threads that have finished
 *     their tasks and are ready to be joined.
 *
 * @b Execution @b @b Workflow @b
 * 1.  A client calls `execute(func, args...)`.
 * 2.  The `executeImp` method is invoked, which creates a new worker thread to run the task.
 * 3.  The new thread is added to the `threadsMap` with a unique ID.
 * 4.  The worker thread executes the task. Upon completion, it pushes its own ID into the `idQueue`.
 * 5.  The worker thread signals the `janitorCV` to wake up the janitor thread, ensuring timely cleanup.
 *
 * @b Synchronization @b @b and @b @b Mutexes @b
 * -   `threadMtx`: A critical mutex that protects shared data structures (`threadsMap` and `idQueue`)
 *     from concurrent access. It ensures that operations on the thread map and ID queue are atomic,
 *     preventing race conditions.
 * -   `janitorMtx`: A mutex dedicated to the `janitorCV` condition variable. It ensures that the
 *     janitor thread waits and wakes up correctly without race conditions.
 * -   `janitorCV`: A condition variable used to signal the janitor thread. It allows the janitor to
 *     sleep until it is explicitly notified (by a finishing worker) or a timeout occurs. This is
 *     more efficient than busy-waiting.
 *
 * @b Janitor @b @b Thread @b
 * The `janitorFunc` runs in a loop, controlled by the `keepRunning` flag. In each cycle, it:
 * 1.  Waits on `janitorCV` for a specific duration or until a signal is received.
 * 2.  After waking up, it locks `threadMtx` to safely access the shared resources.
 * 3.  It calls `joinAll()`, which iterates through the `idQueue`, joins the corresponding threads,
 *     and removes them from `threadsMap`.
 * This design ensures that the main program (e.g., a server) does not need to manually manage thread
 * joining, simplifying the client's code.
 *
 * @b Destructor @b @b Flow @b
 * The destructor (`~SimpleExecutioner()`) ensures a graceful shutdown:
 * 1.  It sets `keepRunning` to `false` to signal the janitor thread to terminate.
 * 2.  It notifies `janitorCV` to wake the janitor from its wait state immediately.
 * 3.  It joins the `janitor` thread to ensure it has finished its cleanup.
 * 4.  It performs a final sweep by calling `joinAll()` to clean up any remaining worker threads that
 *     might have finished after the janitor's last run.
 * 5.  As a final precaution, it iterates over any threads still in `threadsMap` and joins them. This
 *     handles edge cases where threads might not have been added to the `idQueue` before shutdown.
 */
class SimpleExecutioner : public IExecutioner {
public:
    SimpleExecutioner();
    ~SimpleExecutioner();
protected:
    // --- Member Variables ---

    /**
     * @var threadsMap
     * @brief A map storing active worker threads, with their unique ID as the key.
     * Protected by `threadMtx`.
     */
    unordered_map<int, thread> threadsMap;

    /**
     * @var idQueue
     * @brief A queue holding the IDs of threads that have completed their tasks and are ready to be joined.
     * Protected by `threadMtx`.
     */
    queue<int> idQueue;
    
    /**
     * @var janitor
     * @brief The background thread responsible for cleaning up finished worker threads.
     */
    thread janitor;

    /**
     * @var threadMtx
     * @brief The primary mutex for guarding access to `threadsMap` and `idQueue`.
     */
    mutex threadMtx;

    /**
     * @var keepRunning
     * @brief An atomic flag to safely signal the janitor thread to stop running.
     * Being atomic, it prevents data races during read/write operations.
     */
    atomic<bool> keepRunning;

    /**
     * @var threadID
     * @brief An atomic counter to generate unique IDs for each new thread, ensuring thread-safe increments.
     */
    atomic<int> threadID;

    /**
     * @var janitorMtx
     * @brief A mutex specifically for synchronizing the `janitorCV` condition variable.
     */
    std::mutex janitorMtx;
    
    /**
     * @var janitorCV
     * @brief A condition variable to allow the janitor thread to wait efficiently until it is needed.
     */
    std::condition_variable janitorCV;

    // --- Protected Methods ---

    virtual void executeImp(function<void()> task) override;
    
    void runWorker(function<void()> task, int id);
    
    void joinAll();
    
    void janitorFunc();
};