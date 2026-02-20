import pino from "pino";

export const PORT = Number(process.env.PORT) || 3030;

export const logger = pino({
	level: process.env.LOG_LEVEL || "silent",
});

export const AUTH_PATH = process.env.AUTH_PATH || "./auth_info_baileys";

export const CORS_CONFIG = {
	origin: process.env.CORS_ORIGIN || "*",
	methods: ["GET", "POST"],
};

export const BROWSER_CONFIG = ["WhatsApp Bot", "Chrome", "1.0.0"] as const;

// Queue Configuration (Anti-Spam Protection)
export const QUEUE_CONFIG = {
	messagesPerMinute: Number(process.env.QUEUE_MSG_PER_MIN) || 10,
	messagesPerHour: Number(process.env.QUEUE_MSG_PER_HOUR) || 100,
	minDelay: Number(process.env.QUEUE_MIN_DELAY) || 3000, // 3 seconds
	maxDelay: Number(process.env.QUEUE_MAX_DELAY) || 8000, // 8 seconds
};
