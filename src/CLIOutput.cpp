#include "CLIOutput.h"
using namespace std;  
bool CLIOutput::send(const string& msg) {
    // Ensure the message ends with '\n'
    if (!msg.empty() && msg.back() == '\n') {
        cout << msg;
    } else {
        cout << msg << '\n';
    }
    return static_cast<bool>(cout);
}