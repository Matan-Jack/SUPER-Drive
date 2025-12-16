#include <gtest/gtest.h>
#include <atomic>
#include <mutex>
#include <condition_variable>
#include <chrono>
#include <vector>
#include <thread>
#include "../src/PollThreadExecutioner.h"
using namespace std;

class PollThreadExecutionerTests : public ::testing::Test {
protected:
    // A pointer to an executor that will be created before each test and deleted after.
    PollThreadExecutioner* exec;
    //Before each test: Create a pool with 3 working threads.
    void SetUp() override {
        exec = new PollThreadExecutioner(3);
    }
    // After each test: Delete.
    void TearDown() override {
        // calls PollThreadExecutioner (stopFlag + notify_all + join) - So that there are no threads left running after the test.
        delete exec;      
        exec = nullptr;
    }
};

TEST_F(PollThreadExecutionerTests, ExecutesAllTasks) {
    //Sent 40 tasks. done Counts how many tasks have finished (atomic because several threads will update it).
    const int N = 40;
    atomic<int> done{0};
    //We will use cv to wait until all 40 are finished (or timeout).
    mutex m;
    condition_variable cv;
    // Submit 40 tasks to exec. The lambda [&] grabs everything by reference (including done, m, cv, N).
    for (int i = 0; i < N; i++) {
        // Uses IExecutioner::execute(template) -> bind -> executeImp(function<void()>)
        exec->execute([&] {
            // Atomically increments done and returns a new value to v.
            int v = ++done;
            /*
            If this is the last task that finished (done reached 40):
            Lock m (acceptable to align with waiting)
            Wakes up one thread waiting on cv
            */
            if (v == N) {
                lock_guard<mutex> lk(m);
                cv.notify_one();
            }
        });
    }

    unique_lock<mutex> lk(m);
    //Waits until 800ms, or until the predicate becomes true. The predicate checks: whether done == 40.
    //wait_for returns true if the condition was met in time, false otherwise.
    bool ok = cv.wait_for(lk, chrono::milliseconds(800), [&] {
        return done.load() == N;
    });
    // Checking that we made it on time, and that the count is really 40.
    EXPECT_TRUE(ok);
    EXPECT_EQ(done.load(), N);
}

// The purpose of the test: Several different “producers” call exec->execute() simultaneously, and everything still gets queued safely.
TEST_F(PollThreadExecutionerTests, ConcurrentProducers_SubmitTasksSafely) {
    //4 threads submitting 25 tasks each = 100 tasks.
    const int producers = 4;
    const int perProducer = 25;
    const int N = producers * perProducer;
    //A list of tasks and a CV to wait for.
    atomic<int> done{0};
    mutex m;
    condition_variable cv;
    // A vector of threads, pre-allocating space for 4.
    vector<thread> prodThreads;
    prodThreads.reserve(producers);
    //Creates 4 threads. Note: [&] takes p by reference as well, but p is not actually used inside the lambda, so it doesn't matter here.
    for (int p = 0; p < producers; p++) {
        prodThreads.emplace_back([&] {
            //Each producer submits 25 tasks.
            for (int i = 0; i < perProducer; i++) {
                exec->execute([&] {
                    int v = ++done;
                    //If it's the last one to finish- wake up.
                    if (v == N) {
                        lock_guard<mutex> lk(m);
                        cv.notify_one();
                    }
                });
            }
        });
    }
    //Waiting for all producers to finish submitting tasks (not related to completing the tasks).
    for (auto& t : prodThreads) t.join();
    unique_lock<mutex> lk(m);
    bool ok = cv.wait_for(lk, chrono::milliseconds(1200), [&] {
        return done.load() == N;
    });
    EXPECT_TRUE(ok);
    EXPECT_EQ(done.load(), N);
}

//The goal of the test: not only did everyone run—but each task ran exactly once (no less, no more).
TEST_F(PollThreadExecutionerTests, EachTaskRunsExactlyOnce) {
    //Creates a hits array of size 50. Each cell is an atomic that counts how many times task i ran.
    const int N = 50;
    vector<atomic<int>> hits(N);
    for (auto& h : hits) h.store(0);
    atomic<int> done{0};
    mutex m;
    condition_variable cv;
    /*
    i is taken in value (i after the comma).
    If we just did [&] as before, then all tasks would use i by reference,
    and by the time they run i will already be 50, and then they would all write to the same place/out of range.
    */
    for (int i = 0; i < N; i++) {
        exec->execute([&, i] {           // capture i by value (important)
            //Increments the counter of task i.
            hits[i].fetch_add(1);
            int v = ++done;
            if (v == N) {
                lock_guard<mutex> lk(m);
                cv.notify_one();
            }
        });
    }
    unique_lock<mutex> lk(m);
    bool ok = cv.wait_for(lk, chrono::milliseconds(1200), [&] {
        return done.load() == N;
    });
    //If we didn't succeed in time, there's no point in continuing to check for hits because it will create a lot of irrelevant failures.
    ASSERT_TRUE(ok);
    //Checks that each task has run exactly once. If not, adds a detailed message.
    for (int i = 0; i < N; i++) {
        EXPECT_EQ(hits[i].load(), 1) << "Task " << i << " ran " << hits[i].load() << " times";
    }
}

//The purpose of the test: to ensure that the PollThreadExecutioner destructor does not "throw" tasks that remain in the queue, and that it actually waits (joins) until they have finished.
TEST(PollThreadExecutionerDestructorTests, DestructorDrainsQueueAndJoins) {
    const int N = 60;
    atomic<int> done{0};
    mutex m;
    condition_variable cv;
    {
        //Create a local executioner with 4 threads.
        PollThreadExecutioner exec(4);
        //At the end of the block, exec is destroyed. The test expects the destructor to “empty a queue” and wait for all tasks to run.
        for (int i = 0; i < N; i++) {
            exec.execute([&] {
                int v = ++done;
                if (v == N) {
                    lock_guard<mutex> lk(m);
                    cv.notify_one();
                }
            });
        }
        // destructor runs here
    }
    //If the destructor did the job well, done should reach 60.
    unique_lock<mutex> lk(m);
    bool ok = cv.wait_for(lk, chrono::milliseconds(1200), [&] {
        return done.load() == N;
    });
    EXPECT_TRUE(ok);
    EXPECT_EQ(done.load(), N);
}
