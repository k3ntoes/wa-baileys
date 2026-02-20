import {
	DisconnectReason,
	fetchLatestBaileysVersion,
	useMultiFileAuthState as initAuthState,
	isJidBroadcast,
	makeWASocket,
	type WASocket,
} from "@whiskeysockets/baileys";
import * as QC from "qrcode";
import * as qrTerminal from "qrcode-terminal";
import { AUTH_PATH, BROWSER_CONFIG, QUEUE_CONFIG, logger } from "../config";
import type { BotState, MessageLog, QueueMessage } from "../types";
import { getGreeting, sleep } from "../utils";
import { MessageQueueService } from "./message-queue.service";

export class WhatsAppService {
	private socket: WASocket | null = null;
	private onStateUpdate: (state: BotState) => void;
	private messageQueue: MessageQueueService;

	constructor(onStateUpdate: (state: BotState) => void) {
		this.onStateUpdate = onStateUpdate;

		// Initialize message queue with anti-spam settings
		this.messageQueue = new MessageQueueService(
			QUEUE_CONFIG.messagesPerMinute,
			QUEUE_CONFIG.messagesPerHour,
			QUEUE_CONFIG.minDelay,
			QUEUE_CONFIG.maxDelay,
		);

		// Set the callback for actually sending messages
		this.messageQueue.setSendCallback(async (queueMsg: QueueMessage) => {
			return await this.sendQueuedMessage(queueMsg);
		});
	}

	async start(botState: BotState): Promise<WASocket> {
		try {
			const { state, saveCreds } = await initAuthState(AUTH_PATH);
			const { version } = await fetchLatestBaileysVersion();

			this.socket = makeWASocket({
				version,
				logger,
				auth: state,
				printQRInTerminal: true,
				shouldIgnoreJid: (jid) => isJidBroadcast(jid),
				browser: BROWSER_CONFIG as [string, string, string],
			});

			this.setupConnectionHandler(botState);
			this.setupMessageHandler(botState);
			this.setupErrorHandler(botState);
			this.socket.ev.on("creds.update", saveCreds);

			return this.socket;
		} catch (error) {
			console.error("❌ Failed to start WhatsApp service:", error);
			throw error;
		}
	}

	private setupConnectionHandler(botState: BotState) {
		if (!this.socket) return;

		this.socket.ev.on("connection.update", async (update) => {
			try {
				const { connection, lastDisconnect, qr } = update;

				if (qr) {
					botState.status = "qr";
					botState.qrCode = await QC.toDataURL(qr);
					this.onStateUpdate(botState);
					console.log("📱 QR Code generated! Scan with WhatsApp");
					qrTerminal.generate(qr, { small: true });
				}

				if (connection === "close") {
					const shouldReconnect =
						(lastDisconnect?.error as { output?: { statusCode?: number } })?.output?.statusCode !==
						DisconnectReason.loggedOut;
					botState.status = "disconnected";
					botState.qrCode = null;
					this.onStateUpdate(botState);

					console.log("❌ Connection closed. Reconnecting:", shouldReconnect);

					if (shouldReconnect) {
						setTimeout(() => this.start(botState), 5000);
					}
				} else if (connection === "open") {
					botState.status = "connected";
					botState.qrCode = null;
					this.onStateUpdate(botState);
					console.log("✅ WhatsApp Connected!");
				}
			} catch (error) {
				console.error("❌ Connection update error:", error);
			}
		});
	}

	private setupMessageHandler(botState: BotState) {
		if (!this.socket) return;

		this.socket.ev.on("messages.upsert", async ({ messages }) => {
			for (const message of messages) {
				try {
					// Skip if message is from us or is a broadcast
					if (message.key.fromMe || message.key.remoteJid?.includes("broadcast")) {
						continue;
					}

					const messageText = message.message?.conversation || 
                        message.message?.extendedTextMessage?.text || "";

					// Skip empty messages
					if (!messageText.trim()) continue;

					const from = message.key.remoteJid || "";
					const messageId = message.key.id || Date.now().toString();

					// Log received message
					console.log(`📩 Message from ${from}: ${messageText}`);

					// Check if message is "halo" (case insensitive)
					if (messageText.toLowerCase() === "halo") {
						await this.handleHaloMessage(from, messageId, messageText, botState);
					}
				} catch (error) {
					console.error("❌ Error processing message:", error);
					// Continue processing other messages
				}
			}
		});
	}

	private setupErrorHandler(_botState: BotState) {
		if (!this.socket) return;

		// Handle session errors (Bad MAC, decryption errors, etc.)
		this.socket.ev.on("creds.update", () => {
			// Session updated successfully
		});

		// Global error handler for uncaught errors
		this.socket.ev.on("messaging-history.set", ({ isLatest }) => {
			if (isLatest) {
				console.log("📱 Synced message history");
			}
		});

		// Log any errors during message decryption
		process.on("unhandledRejection", (error: Error) => {
			if (error?.message?.includes("Bad MAC")) {
				console.error("⚠️  Session decryption error detected (Bad MAC)");
				console.error("ℹ️  This usually means the session is corrupted.");
				console.error("ℹ️  Please run: bun run clean:auth && bun run dev");
				console.error("ℹ️  Then scan the QR code again.");
			}
		});
	}

	private async handleHaloMessage(from: string, messageId: string, messageText: string, botState: BotState) {
		if (!this.socket) {
			console.error("❌ Socket not initialized");
			return;
		}

		if (!from) {
			console.error("❌ Invalid sender");
			return;
		}

		try {
			const greeting = getGreeting();
			const reply = `Halo, ${greeting}! 👋`;

			// Create log entry
			const logEntry: MessageLog = {
				id: messageId,
				from: from.replace("@s.whatsapp.net", ""),
				message: messageText,
				reply,
				timestamp: new Date(),
				delay: 0, // Will be set by queue
				status: "queued",
			};

			botState.logs.push(logEntry);
			this.onStateUpdate(botState);

			// Add to queue instead of sending immediately
			const queueId = this.messageQueue.enqueue(from, messageText, reply, "normal");

			// Show queue stats
			const capacity = this.messageQueue.getRemainingCapacity();
			console.log(
				`📊 Queue: ${this.messageQueue.getQueueSize()} pending | Capacity: ${capacity.perMinute}/min, ${capacity.perHour}/hr`,
			);

			console.log(`✅ Message from ${from} added to queue (ID: ${queueId})`);
		} catch (error) {
			console.error(`❌ Error handling message from ${from}:`, error);
		}
	}

	/**
	 * Actually send a message from the queue
	 */
	private async sendQueuedMessage(queueMsg: QueueMessage): Promise<boolean> {
		if (!this.socket) {
			console.error("❌ Socket not initialized");
			return false;
		}

		try {
			console.log(`📤 Sending message to ${queueMsg.from}...`);

			// Send typing indicator
			await this.socket.presenceSubscribe(queueMsg.from);
			await this.socket.sendPresenceUpdate("composing", queueMsg.from);

			// Simulate typing for realism (1-2 seconds)
			const typingDelay = Math.floor(Math.random() * 1000) + 1000;
			await sleep(typingDelay);

			// Stop typing indicator
			await this.socket.sendPresenceUpdate("paused", queueMsg.from);

			// Send the actual message
			await this.socket.sendMessage(queueMsg.from, { text: queueMsg.reply });

			return true;
		} catch (error) {
			console.error(`❌ Error sending queued message to ${queueMsg.from}:`, error);
			return false;
		}
	}

	getSocket(): WASocket | null {
		return this.socket;
	}

	getQueue(): MessageQueueService {
		return this.messageQueue;
	}
}
