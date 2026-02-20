#!/bin/bash

# Kill process on port 3030
echo "🔍 Checking for process on port 3030..."

PID=$(lsof -ti :3030)

if [ -z "$PID" ]; then
    echo "✅ No process found on port 3030"
else
    echo "⚠️  Found process $PID on port 3030"
    echo "🔨 Killing process..."
    kill -9 $PID
    echo "✅ Process killed successfully"
fi
