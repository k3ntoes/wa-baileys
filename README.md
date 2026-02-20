# WhatsApp Bot - Modular Structure

## 🗂️ Struktur File

```
wa-baileys/
├── src/
│   ├── config/
│   │   └── index.ts              # Konfigurasi aplikasi (PORT, logger, queue, dll)
│   ├── services/
│   │   ├── whatsapp.service.ts   # Service WhatsApp (koneksi & message handler)
│   │   ├── socket.service.ts     # Service Socket.IO (komunikasi frontend)
│   │   └── message-queue.service.ts  # Service antrian pesan (anti-spam)
│   ├── types/
│   │   ├── index.ts              # Type definitions & interfaces
│   │   └── queue.ts              # Queue-related types
│   ├── utils/
│   │   └── index.ts              # Helper functions
│   └── index.ts                  # Entry point aplikasi
├── auth_info_baileys/        # Folder autentikasi WhatsApp
├── package.json
└── biome.json
```

## 📁 Penjelasan Modul

### 1. **config/** - Konfigurasi
- `PORT`: Port server (default: 3030)
- `logger`: Konfigurasi Pino logger
- `AUTH_PATH`: Path folder autentikasi
- `CORS_CONFIG`: Konfigurasi CORS
- `BROWSER_CONFIG`: Konfigurasi browser untuk WhatsApp
- `QUEUE_CONFIG`: Konfigurasi antrian pesan (rate limiting)

### 2. **types/** - Type Definitions
- `MessageLog`: Interface untuk log pesan
- `BotState`: Interface untuk state bot
- `QueueMessage`: Interface untuk pesan di antrian
- `QueueStats`: Interface untuk statistik antrian

### 3. **utils/** - Helper Functions
- `getGreeting()`: Mendapatkan sapaan berdasarkan waktu
- `getRandomDelay()`: Generate random delay 2-8 detik
- `sleep()`: Promise untuk delay

### 4. **services/whatsapp.service.ts** - WhatsApp Service
Class `WhatsAppService` menangani:
- Koneksi WhatsApp
- QR Code generation
- Message handling dengan queue system
- Auto-reply "halo" dengan greeting
- Integration dengan message queue untuk anti-spam

### 5. **services/socket.service.ts** - Socket.IO Service
Class `SocketIOService` menangani:
- HTTP Server
- Socket.IO connection
- Emit state ke frontend
- Handle frontend connections

### 6. **services/message-queue.service.ts** - Message Queue Service 🔥
Class `MessageQueueService` menangani:
- **Anti-Spam Protection**: Rate limiting untuk mencegah blokir WhatsApp
- **Queue Management**: Antrian pesan dengan priority (high, normal, low)
- **Rate Limiting**: Max 10 msg/menit, 100 msg/jam (configurable)
- **Smart Delay**: Random delay 3-8 detik antar pesan
- **Auto Retry**: Retry otomatis jika gagal (max 3x)
- **Statistics**: Tracking pesan sent, failed, queued

**Kenapa penting?**
- ✅ Mencegah spam detection oleh WhatsApp
- ✅ Menghindari phone number banned/blocked
- ✅ Terlihat lebih natural (seperti manusia)
- ✅ Scalable untuk handle banyak pesan

### 6. **index.ts** - Entry Point
File utama yang:
- Initialize semua services
- Menghubungkan WhatsApp service dengan Socket.IO service
- Start server

## 🚀 Cara Menjalankan

```bash
# Install dependencies
bun install

# Copy environment file (optional)
cp .env.example .env

# Development mode (hot reload)
bun run dev

# Production mode
bun start

# Build aplikasi
bun run build
```

## 🛠️ Scripts Tersedia

```bash
bun run dev             # Development dengan hot reload
bun run start           # Production mode
bun run build           # Build aplikasi
bun run format          # Format kode dengan Biome
bun run lint            # Check lint
bun run lint:fix        # Fix lint issues
bun run clean           # Hapus dist dan auth folders
bun run clean:auth      # Hapus auth folder saja
bun run clean:restart   # Clean auth + kill bot (fix Bad MAC error)
./scripts/kill-port.sh  # Kill process di port 3030
```

## 🔧 Keuntungan Struktur Modular

1. **Separation of Concerns**: Setiap modul memiliki tanggung jawab yang jelas
2. **Mudah di-maintain**: Lebih mudah menemukan dan memperbaiki bug
3. **Reusable**: Service bisa digunakan ulang di bagian lain
4. **Testable**: Lebih mudah untuk unit testing
5. **Scalable**: Mudah menambahkan fitur baru tanpa mengubah kode lama

## 🚀 Message Queue System (Anti-Spam Protection)

Bot ini dilengkapi dengan **sistem antrian pesan cerdas** untuk mencegah spam detection dan blokir dari WhatsApp.

### ✨ Fitur Queue System

**Rate Limiting**
- ⏱️ Max **10 pesan/menit** (configurable)
- 🕐 Max **100 pesan/jam** (configurable)
- ⏰ Delay **3-8 detik** antar pesan (random, terlihat natural)

**Priority Queue**
- 🔴 **High Priority**: Dikirim lebih dulu
- 🟡 **Normal Priority**: Dikirim sesuai urutan
- 🟢 **Low Priority**: Dikirim terakhir

**Smart Features**
- 🔄 Auto retry jika gagal (max 3 kali)
- 📊 Real-time statistics (queued, sent, failed)
- 💬 Typing indicator untuk realism
- 🎲 Random delay untuk terlihat seperti manusia

### 📊 Cara Kerja

```
Pesan Masuk → Validasi → Tambah ke Queue → Rate Limit Check → Send
                                              ↓
                                        Delay 3-8s
```

**Flow Detail:**
1. User mengirim "halo"
2. Bot menerima dan validasi pesan
3. Bot menambahkan ke queue (status: `queued`)
4. Queue processor mengecek rate limit
5. Jika aman, tunggu random delay (3-8s)
6. Kirim typing indicator
7. Kirim pesan
8. Update statistics

### ⚙️ Konfigurasi Queue

Edit file `.env` atau environment variables:

```bash
# Jumlah maksimal pesan per menit
QUEUE_MSG_PER_MIN=10

# Jumlah maksimal pesan per jam
QUEUE_MSG_PER_HOUR=100

# Delay minimum antar pesan (milliseconds)
QUEUE_MIN_DELAY=3000

# Delay maksimum antar pesan (milliseconds)
QUEUE_MAX_DELAY=8000
```

**Rekomendasi Setting:**

| Use Case | Per Min | Per Hour | Min Delay | Max Delay |
|----------|---------|----------|-----------|-----------|
| **Personal** (Safe) | 5 | 50 | 5000ms | 10000ms |
| **Business** (Default) | 10 | 100 | 3000ms | 8000ms |
| **High Volume** (Risky) | 15 | 150 | 2000ms | 5000ms |

⚠️ **Warning**: Setting terlalu agresif bisa menyebabkan ban!

### 📈 Monitoring Queue

Bot secara otomatis menampilkan statistik queue di console:

```
📊 Queue: 5 pending | Capacity: 8/min, 95/hr
⏳ Processing message from 628xxx (delay: 4.2s)
✅ Message sent to 628xxx (25/125 total)
```

**Statistik yang ditampilkan:**
- Jumlah pesan di antrian
- Kapasitas tersisa (per menit & per jam)
- Delay yang digunakan
- Total pesan terkirim

### 🛡️ Anti-Spam Best Practices

1. **Jangan kirim broadcast massal**: WhatsApp akan deteksi sebagai spam
2. **Gunakan delay yang wajar**: 3-8 detik cukup natural
3. **Batasi jumlah pesan**: Jangan lebih dari 100-150 pesan/jam
4. **Variasi balasan**: Jangan selalu kirim pesan yang sama
5. **Monitor queue**: Pastikan tidak ada backlog besar

### 💡 Tips Production

```bash
# Set rate limit lebih konservatif
QUEUE_MSG_PER_MIN=5
QUEUE_MSG_PER_HOUR=50
QUEUE_MIN_DELAY=5000
QUEUE_MAX_DELAY=12000

# Monitor logs
bun run dev | grep "Queue:"

# Check queue stats di code
const stats = whatsappService.getQueue().getStats();
console.log(stats);
```

## 🌍 Environment Variables

Buat file `.env` di root folder (atau gunakan `.env.example`):

```bash
# Server Configuration
PORT=3030

# WhatsApp Configuration
AUTH_PATH=./auth_info_baileys

# Logging (silent, fatal, error, warn, info, debug, trace)
LOG_LEVEL=silent

# CORS
CORS_ORIGIN=*

# Message Queue Configuration (Anti-Spam)
QUEUE_MSG_PER_MIN=10      # Max pesan per menit
QUEUE_MSG_PER_HOUR=100    # Max pesan per jam
QUEUE_MIN_DELAY=3000      # Min delay (ms)
QUEUE_MAX_DELAY=8000      # Max delay (ms)
```

Semua environment variables bersifat opsional dan memiliki nilai default.

## 📝 Contoh Menambahkan Fitur Baru

### Menambahkan Command Baru

Edit `src/services/whatsapp.service.ts`:

```typescript
// Di method setupMessageHandler, tambahkan kondisi baru
if (messageText.toLowerCase() === "info") {
  await this.handleInfoMessage(from, messageId, messageText, botState);
}

// Buat method baru
private async handleInfoMessage(...) {
  // Logic untuk command info
}
```

### Menambahkan Konfigurasi Baru

Edit `src/config/index.ts`:

```typescript
export const MAX_RETRY = 3;
export const RECONNECT_DELAY = 5000;
```

## 🎯 Tips Maintenance

1. Gunakan **Biome** untuk formatting:
   ```bash
   bun biome format --write src/
   ```

2. Selalu export type/interface dari `types/index.ts`

3. Simpan konstanta di `config/index.ts`, jangan hardcode

4. Pisahkan logic bisnis ke dalam method terpisah di service

## 🐛 Troubleshooting

### Error: "Bad MAC" atau "Failed to decrypt message"

**Penyebab**: 
- Session WhatsApp corrupted atau tidak valid
- WhatsApp di-logout dari device lain
- Auth session sudah terlalu lama
- File autentikasi rusak
- Mengirim pesan saat session sedang bermasalah

**Gejala**:
```
Failed to decrypt message with any known session...
Session error:Error: Bad MAC
```

**Solusi Cepat**:
```bash
# Gunakan script otomatis (recommended)
bun run clean:restart

# Kemudian jalankan
bun run dev
```

**Solusi Manual**:
```bash
# 1. Kill aplikasi yang berjalan
./scripts/kill-port.sh

# 2. Hapus folder autentikasi
rm -rf auth_info_baileys

# 3. Restart aplikasi dan scan QR code ulang
bun run dev
```

**Pencegahan**:
- Jangan logout dari WhatsApp Web jika bot masih running
- Backup folder `auth_info_baileys` secara berkala (opsional)
- Restart bot setiap 24 jam jika digunakan production (opsional)

**Error Handling**:
Bot sekarang akan otomatis mendeteksi error "Bad MAC" dan memberikan instruksi di console.

### QR Code tidak muncul

**Penyebab**: Library qrcode-terminal belum terinstall

**Solusi**:
```bash
bun install qrcode-terminal
```

### Port sudah digunakan

**Solusi**: Ganti PORT di `src/config/index.ts` atau kill process:
```bash
# Cek process di port 3030
lsof -i :3030

# Kill process
kill -9 <PID>
```

### Bot tidak merespon pesan

**Checklist**:
- ✅ WhatsApp sudah terkoneksi (cek log "WhatsApp Connected!")
- ✅ Pesan bukan dari diri sendiri
- ✅ Pesan bukan broadcast
- ✅ Kata kunci "halo" (case insensitive)

### Warning: ws.WebSocket events not implemented in Bun

**Penyebab**: Bun menggunakan WebSocket implementation sendiri yang berbeda dari library `ws`

**Status**: ⚠️ Warning ini **normal** dan **tidak mempengaruhi fungsionalitas** aplikasi

**Penjelasan**: 
- Socket.IO menggunakan library `ws` di balik layar untuk WebSocket
- Bun memiliki implementasi WebSocket native sendiri yang lebih cepat
- Warning muncul karena beberapa event dari `ws` tidak tersedia di Bun
- Socket.IO tetap berfungsi dengan baik menggunakan fallback mechanism

**Tidak perlu action**: 
- ✅ Aplikasi berjalan normal
- ✅ Frontend tetap bisa connect via WebSocket
- ✅ Real-time communication tetap berfungsi perfectly

**Cara menyembunyikan warning** (opsional):
```bash
# Redirect stderr untuk hide warnings (tidak recommended)
bun run dev 2>/dev/null

# Atau gunakan Node.js jika warning mengganggu
node --import tsx src/index.ts
```

**Rekomendasi**: Biarkan warning ini muncul, tidak berbahaya dan menunjukkan bahwa Bun sedang menggunakan implementasi native-nya yang lebih cepat.
