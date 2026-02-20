# Message Queue System - Quick Reference

## 🎯 Overview

Sistem antrian pesan dengan rate limiting untuk mencegah spam detection dan blokir WhatsApp.

## 📊 Default Configuration

```
Max Messages: 10/minute, 100/hour
Delay Range: 3-8 seconds (random)
Retry Limit: 3 attempts
Priority Levels: high, normal, low
```

## 🚀 Quick Start

```typescript
// Queue automatically active - no setup needed!
// Semua pesan "halo" otomatis masuk queue

// Access queue stats
const stats = whatsappService.getQueue().getStats();
console.log(stats);
// Output: { queued: 2, processing: 1, completed: 45, failed: 0, totalProcessed: 45 }

// Check remaining capacity
const capacity = whatsappService.getQueue().getRemainingCapacity();
console.log(capacity);
// Output: { perMinute: 8, perHour: 95 }

// Get queue size
const size = whatsappService.getQueue().getQueueSize();
console.log(`Messages in queue: ${size}`);
```

## ⚙️ Configuration via .env

```bash
QUEUE_MSG_PER_MIN=10      # Messages per minute limit
QUEUE_MSG_PER_HOUR=100    # Messages per hour limit
QUEUE_MIN_DELAY=3000      # Minimum delay in ms
QUEUE_MAX_DELAY=8000      # Maximum delay in ms
```

## 📋 Recommended Settings

### Personal Use (Very Safe)
```bash
QUEUE_MSG_PER_MIN=5
QUEUE_MSG_PER_HOUR=50
QUEUE_MIN_DELAY=5000
QUEUE_MAX_DELAY=10000
```

### Business Use (Default - Safe)
```bash
QUEUE_MSG_PER_MIN=10
QUEUE_MSG_PER_HOUR=100
QUEUE_MIN_DELAY=3000
QUEUE_MAX_DELAY=8000
```

### High Volume (Risky - Use with Caution)
```bash
QUEUE_MSG_PER_MIN=15
QUEUE_MSG_PER_HOUR=150
QUEUE_MIN_DELAY=2000
QUEUE_MAX_DELAY=5000
```

⚠️ **WARNING**: Aggressive settings may result in phone number ban!

## 📈 Console Output

```
📊 Queue Settings:
   • Max 10 messages/minute
   • Max 100 messages/hour
   • Delay between messages: 3-8s

📥 Message queued [normal]: 628xxx (Queue size: 3)
⚙️  Queue processor started
📊 Queue: 3 pending | Capacity: 7/min, 95/hr
⏳ Processing message from 628xxx (delay: 4.2s)
📤 Sending message to 628xxx...
✅ Message sent to 628xxx (15/15 total)
⏹️  Queue processor stopped (queue empty)
```

## 🔍 Understanding Queue States

| State | Description |
|-------|-------------|
| `queued` | Message waiting in queue |
| `processing` | Currently being sent |
| `completed` | Successfully sent |
| `failed` | Failed after retries |

## 💡 Best Practices

1. ✅ **Don't disable queue** - It prevents spam detection
2. ✅ **Monitor statistics** - Watch for high failure rates
3. ✅ **Use conservative settings** - Start slow, increase if safe
4. ✅ **Random delays** - Makes bot look more human
5. ✅ **Respect limits** - Don't exceed 150 messages/hour

## 🛠️ Troubleshooting

### Queue not processing
```bash
# Check if messages are being queued
# Look for: "📥 Message queued"

# Check if processor started
# Look for: "⚙️ Queue processor started"
```

### Too many queued messages
```bash
# Clear queue (emergency only!)
whatsappService.getQueue().clearQueue();

# Or restart bot
bun run clean:restart
bun run dev
```

### Messages sent too slowly
```bash
# Reduce delays in .env
QUEUE_MIN_DELAY=2000
QUEUE_MAX_DELAY=4000

# Increase rate limits (carefully!)
QUEUE_MSG_PER_MIN=15
```

### Messages sent too quickly (risk of ban)
```bash
# Increase delays
QUEUE_MIN_DELAY=5000
QUEUE_MAX_DELAY=12000

# Decrease rate limits
QUEUE_MSG_PER_MIN=5
QUEUE_MSG_PER_HOUR=50
```

## 📚 API Reference

### MessageQueueService Methods

```typescript
// Add message to queue
enqueue(from: string, message: string, reply: string, priority?: 'high' | 'normal' | 'low'): string

// Get statistics
getStats(): QueueStats

// Get queue size
getQueueSize(): number

// Get remaining capacity
getRemainingCapacity(): { perMinute: number, perHour: number }

// Clear queue (emergency only)
clearQueue(): number
```

## 🎓 Advanced Usage

### Custom Priority
```typescript
// In whatsapp.service.ts, modify handleHaloMessage:
this.messageQueue.enqueue(from, messageText, reply, "high"); // High priority
```

### Custom Rate Limits per User
```typescript
// Implement user-based rate limiting
// TODO: Add user tracking in queue service
```

### Queue Monitoring Dashboard
```typescript
// Create periodic stats logger
setInterval(() => {
  const stats = whatsappService.getQueue().getStats();
  console.log('📊 Queue Stats:', JSON.stringify(stats, null, 2));
}, 60000); // Every minute
```

## 🔐 Security Notes

- Queue stats tidak mengandung isi pesan (privacy protected)
- Phone numbers di-mask di logs
- Retry logic prevents message loss
- Rate limiting prevents account suspension

## 📞 Support

Jika mengalami masalah dengan queue system:
1. Check console logs untuk error messages
2. Verify .env configuration
3. Monitor queue statistics
4. Restart bot jika perlu: `bun run clean:restart`

---

**Last Updated**: Message Queue System v1.0.0
**Status**: Production Ready ✅
