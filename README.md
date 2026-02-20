# WhatsApp Bot - Modular Structure

> WhatsApp bot dengan message queue system untuk mencegah spam detection dan ban. Built with TypeScript, Bun, dan Baileys.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-000000?style=flat&logo=bun&logoColor=white)](https://bun.sh/)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-success)](https://github.com)

## ✨ Features

### 🚀 Core Features
- ✅ **WhatsApp Web Integration** - Connect ke WhatsApp tanpa API official
- ✅ **QR Code Authentication** - Easy setup dengan scan QR di terminal
- ✅ **Auto-Reply System** - Balas pesan otomatis dengan greeting
- ✅ **Real-time Updates** - Socket.IO untuk monitoring live
- ✅ **Session Persistence** - Auth session tersimpan, tidak perlu scan QR berulang

### 🛡️ Anti-Spam Protection
- ✅ **Message Queue System** - Antrian pesan dengan priority
- ✅ **Rate Limiting** - Max 10 msg/min, 100 msg/hour (configurable)
- ✅ **Smart Delays** - Random 3-8 detik delay antar pesan
- ✅ **Auto Retry** - Retry otomatis jika gagal kirim
- ✅ **Statistics Tracking** - Monitor queue performance

### 🏗️ Architecture
- ✅ **Modular Design** - Separation of concerns (config, services, types, utils)
- ✅ **Type-Safe** - Full TypeScript dengan strict mode
- ✅ **Error Handling** - Comprehensive error handling & recovery
- ✅ **Environment Config** - Easy configuration via `.env`
- ✅ **Production Ready** - PM2/Docker deployment support

### 🔧 Developer Experience
- ✅ **Hot Reload** - Development dengan auto-restart (Bun)
- ✅ **Code Quality** - Biome linter & formatter
- ✅ **Clean Scripts** - Utility scripts untuk troubleshooting
- ✅ **Documentation** - Comprehensive docs & inline comments

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Features](#-features)
- [Struktur File](#%EF%B8%8F-struktur-file)
- [Penjelasan Modul](#-penjelasan-modul)
- [Cara Menjalankan](#-cara-menjalankan)
- [Scripts Tersedia](#%EF%B8%8F-scripts-tersedia)
- [Message Queue System](#-message-queue-system-anti-spam-protection)
- [Environment Variables](#-environment-variables)
- [Menambahkan Fitur Baru](#-contoh-menambahkan-fitur-baru)
- [Maintenance Tips](#-tips-maintenance)
- [Production Deployment](#-production-deployment)
- [Troubleshooting](#-troubleshooting)
- [Tech Stack](#%EF%B8%8F-tech-stack)
- [Support](#-support)
## ⚡ Quick Start

```bash
# 1. Clone repository (or extract files)
cd wa-baileys

# 2. Install dependencies
bun install

# 3. (Optional) Copy environment file
cp .env.example .env

# 4. Start development server
bun run dev

# 5. Scan QR code yang muncul di terminal dengan WhatsApp
# 6. Kirim pesan "halo" ke nomor bot untuk test
```

**That's it!** Bot akan otomatis reply dengan greeting berdasarkan waktu.

### 📱 First Run

Saat pertama kali run:
1. QR code akan muncul di terminal
2. Buka WhatsApp di HP → Settings → Linked Devices → Link a Device
3. Scan QR code di terminal
4. Tunggu sampai muncul "✅ WhatsApp Connected!"
5. Send "halo" dari nomor lain untuk test bot

**Session tersimpan** di folder `auth_info_baileys/`, jadi tidak perlu scan QR lagi di next run.
## �🗂️ Struktur File

```
wa-baileys/
├── src/
│   ├── config/
│   │   └── index.ts                  # Konfigurasi (PORT, logger, queue, dll)
│   ├── services/
│   │   ├── whatsapp.service.ts       # WhatsApp connection & messaging
│   │   ├── socket.service.ts         # Socket.IO server
│   │   └── message-queue.service.ts  # Message queue (anti-spam)
│   ├── types/
│   │   ├── index.ts                  # Main type definitions
│   │   └── queue.ts                  # Queue-related types
│   ├── utils/
│   │   └── index.ts                  # Helper functions
│   └── index.ts                      # Application entry point
├── scripts/
│   ├── kill-port.sh                  # Kill process on port 3030
│   └── clean-restart.sh              # Clean auth & restart bot
├── auth_info_baileys/                # WhatsApp authentication (auto-created)
├── dist/                             # Build output (auto-created)
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore rules
├── biome.json                        # Biome linter config
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies & scripts
├── README.md                         # Main documentation (this file)
└── QUEUE_GUIDE.md                    # Queue system quick reference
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

### 7. **index.ts** - Entry Point
File utama yang:
- Initialize bot state
- Create Socket.IO service instance
- Create WhatsApp service dengan queue integration
- Start HTTP server
- Connect all services

### 8. **scripts/** - Utility Scripts
- `kill-port.sh`: Kill process yang menggunakan port 3030
- `clean-restart.sh`: Clean auth folder + kill bot (automated troubleshooting)

### 9. **Configuration Files**
- `.env.example`: Template environment variables
- `tsconfig.json`: TypeScript compiler configuration
- `biome.json`: Code formatter & linter configuration
- `.gitignore`: Files/folders to ignore in git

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

## � File Penting

| File | Deskripsi | Auto-Created |
|------|-----------|-------------|
| `src/index.ts` | Entry point aplikasi | ❌ |
| `src/config/index.ts` | Semua konfigurasi | ❌ |
| `src/services/*.ts` | Business logic services | ❌ |
| `src/types/*.ts` | TypeScript types | ❌ |
| `.env` | Environment variables (copy dari `.env.example`) | ⚠️ Manual |
| `auth_info_baileys/` | WhatsApp session data | ✅ Auto |
| `dist/` | Build output | ✅ Auto |
| `node_modules/` | Dependencies | ✅ Auto |

## 📝 Contoh Menambahkan Fitur Baru

### Menambahkan Command Baru

Edit `src/services/whatsapp.service.ts`:

```typescript
// Di method setupMessageHandler, tambahkan kondisi baru
if (messageText.toLowerCase() === "info") {
  await this.handleInfoMessage(from, messageId, messageText, botState);
}

// Buat method baru
private async handleInfoMessage(
  from: string,
  messageId: string,
  messageText: string,
  botState: BotState
) {
  const reply = "Bot Info:\nVersion: 1.0.0\nStatus: Active";
  
  // Add to queue dengan priority normal
  this.messageQueue.enqueue(from, messageText, reply, "normal");
}
```

### Menambahkan Konfigurasi Baru

Edit `src/config/index.ts`:

```typescript
export const MAX_RETRY = Number(process.env.MAX_RETRY) || 3;
export const RECONNECT_DELAY = Number(process.env.RECONNECT_DELAY) || 5000;
```

Lalu tambahkan ke `.env.example`:
```bash
MAX_RETRY=3
RECONNECT_DELAY=5000
```

## 🎯 Tips Maintenance

1. **Format kode dengan Biome**:
   ```bash
   bun run format
   bun run lint:fix
   ```

2. **Selalu export type/interface dari `types/index.ts`**

3. **Simpan konstanta di `config/index.ts`**, jangan hardcode di service

4. **Pisahkan logic bisnis** ke dalam method terpisah di service

5. **Monitor queue statistics** untuk prevent spam issues:
   ```bash
   bun run dev | grep "📊 Queue:"
   ```

6. **Backup auth session** secara berkala (production):
   ```bash
   cp -r auth_info_baileys auth_backup_$(date +%Y%m%d)
   ```

7. **Update dependencies** secara berkala:
   ```bash
   bun update
   ```

## 🚦 Production Deployment

### Checklist Sebelum Production

- [ ] Set environment variables yang sesuai (`.env` file)
- [ ] Configure queue settings untuk production (lebih konservatif)
- [ ] Setup process manager (PM2, systemd, atau Docker)
- [ ] Enable logging level yang appropriate (`info` atau `warn`)
- [ ] Backup auth session secara berkala
- [ ] Monitor queue statistics
- [ ] Setup error alerting

### Recommended Production Settings

```bash
# .env untuk production
LOG_LEVEL=info
QUEUE_MSG_PER_MIN=5
QUEUE_MSG_PER_HOUR=50
QUEUE_MIN_DELAY=5000
QUEUE_MAX_DELAY=12000
```

### Running with PM2

```bash
# Install PM2
bun install -g pm2

# Start bot
pm2 start bun --name "wa-bot" -- run start

# Monitor
pm2 logs wa-bot
pm2 monit

# Auto-restart on server reboot
pm2 startup
pm2 save
```

### Docker Deployment (Optional)

Create `Dockerfile`:
```dockerfile
FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install

COPY . .

EXPOSE 3030

CMD ["bun", "run", "start"]
```

Run with Docker:
```bash
docker build -t wa-bot .
docker run -d -p 3030:3030 --name wa-bot wa-bot
```

## 📚 Dokumentasi Tambahan

- **[QUEUE_GUIDE.md](QUEUE_GUIDE.md)** - Panduan lengkap message queue system
- **[Baileys Documentation](https://github.com/WhiskeySockets/Baileys)** - WhatsApp library docs
- **[Biome Documentation](https://biomejs.dev/)** - Linter & formatter docs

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

## 🛠️ Tech Stack

### Core Technologies
- **[Bun](https://bun.sh/)** - Fast JavaScript runtime & package manager
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Baileys](https://github.com/WhiskeySockets/Baileys)** - WhatsApp Web API library
- **[Socket.IO](https://socket.io/)** - Real-time bidirectional communication
- **[Pino](https://getpino.io/)** - Fast JSON logger

### Development Tools
- **[Biome](https://biomejs.dev/)** - Fast formatter & linter (replaces ESLint + Prettier)
- **[QRCode](https://www.npmjs.com/package/qrcode)** - QR code generation
- **[QRCode Terminal](https://www.npmjs.com/package/qrcode-terminal)** - Terminal QR display

### Architecture
- **Modular Service Layer** - Separation of concerns
- **Message Queue System** - Anti-spam protection
- **Type-Safe** - Full TypeScript coverage
- **Event-Driven** - Baileys event system
- **Real-time Updates** - Socket.IO integration

## 📊 Project Statistics

```
Total Files: ~17 TypeScript/JavaScript files
Lines of Code: ~1000+ LOC
Services: 3 (WhatsApp, Socket.IO, Queue)
Configuration: Environment-based
Type Safety: 100% TypeScript
Code Quality: Biome linter + formatter
```

## 🤝 Contributing

Project ini dibuat dengan struktur modular untuk memudahkan maintenance dan development. Jika ingin contribute:

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

**Coding Standards:**
- Use TypeScript untuk semua files
- Follow existing code structure
- Run `bun run lint:fix` before commit
- Add JSDoc comments untuk public methods
- Keep functions small and focused

## 📝 License & Credits

### Dependencies
- **Baileys** - WhatsApp Web API implementation
- **Bun** - JavaScript runtime
- **Socket.IO** - Real-time engine
- All other dependencies listed in `package.json`

### Author
WhatsApp Bot with Message Queue System - 2026

**Built with ❤️ using Bun & TypeScript**

---

## 🔗 Quick Links

- 📖 [Full Documentation](README.md) (this file)
- 🚀 [Queue System Guide](QUEUE_GUIDE.md)
- 🐛 [Issue Tracker](#) (if using GitHub)
- 💬 [Discussions](#) (if using GitHub)

## 📞 Support

Jika menemukan masalah atau butuh bantuan:

1. Check [Troubleshooting](#-troubleshooting) section di atas
2. Review [QUEUE_GUIDE.md](QUEUE_GUIDE.md) untuk queue issues
3. Check console logs untuk error details
4. Verify environment variables di `.env`
5. Try `bun run clean:restart` untuk reset auth

**Last Updated**: February 2026
**Version**: 1.0.0
**Status**: ✅ Production Ready
