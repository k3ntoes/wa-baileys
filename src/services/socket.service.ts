import { Server as HttpServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import { CORS_CONFIG } from "../config";
import type { BotState } from "../types";

export class SocketIOService {
	private httpServer: HttpServer;
	private io: SocketServer;
	private botState: BotState;

	constructor(botState: BotState) {
		this.botState = botState;
		this.httpServer = new HttpServer();
		this.io = new SocketServer(this.httpServer, {
			cors: CORS_CONFIG,
			// Note: Bun shows ws.WebSocket warnings but works fine
			transports: ["polling", "websocket"],
		});

		this.setupSocketHandlers();
	}

	private setupSocketHandlers() {
		this.io.on("connection", (socket) => {
			console.log("📱 Frontend connected");
			this.emitState();

			socket.on("disconnect", () => {
				console.log("📱 Frontend disconnected");
			});
		});
	}

	emitState() {
		this.io.emit("state", {
			status: this.botState.status,
			qrCode: this.botState.qrCode,
			logs: this.botState.logs.slice(-50), // Last 50 messages
		});
	}

	listen(port: number, callback: () => void) {
		this.httpServer.on("error", (error: NodeJS.ErrnoException) => {
			if (error.code === "EADDRINUSE") {
				console.error(`❌ Port ${port} is already in use`);
				process.exit(1);
			} else {
				console.error("❌ Server error:", error);
				process.exit(1);
			}
		});

		this.httpServer.listen(port, callback);
	}

	getIO(): SocketServer {
		return this.io;
	}
}
