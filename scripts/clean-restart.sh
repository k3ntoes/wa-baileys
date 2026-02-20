#!/bin/bash

echo "🧹 Cleaning authentication and restarting bot..."
echo ""

# Kill process on port 3030
echo "1️⃣  Stopping running bot..."
PID=$(lsof -ti :3030 2>/dev/null)
if [ ! -z "$PID" ]; then
    kill -9 $PID 2>/dev/null
    echo "   ✅ Bot stopped (PID: $PID)"
else
    echo "   ℹ️  No bot running"
fi

# Remove auth folder
echo ""
echo "2️⃣  Removing authentication data..."
if [ -d "auth_info_baileys" ]; then
    rm -rf auth_info_baileys
    echo "   ✅ Auth folder deleted"
else
    echo "   ℹ️  Auth folder already clean"
fi

echo ""
echo "✨ Clean complete! Ready for fresh start."
echo ""
echo "📋 Next steps:"
echo "   1. Run: bun run dev"
echo "   2. Scan the QR code with WhatsApp"
echo "   3. Wait for 'WhatsApp Connected!' message"
echo ""
