#pragma once
#include <functional>

using namespace std;

/**
 * This pattern decouples a task's creation from its execution, allowing for different
 * execution strategies to be used interchangeably.
 * That Interface allowed any function to run on different thread with any signature.
 */
class IExecutioner {
public:
    virtual ~IExecutioner() = default;
    // Binds a function and its arguments into a command and requests execution.
    template<typename Function, typename... Args>
    void execute(Function&& func, Args&&... args) {
        // This public template calls the private, pure virtual implementation,
        // allowing the concrete factory to define the threading logic.
        executeImp(
            function<void()>(bind(forward<Function>(func), forward<Args>(args)...))
        );
    }

protected:
    virtual void executeImp(function<void()> task) = 0;
};
