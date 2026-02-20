// Get greeting based on time
export function getGreeting(): string {
	const hour = new Date().getHours();
	if (hour >= 0 && hour < 11) {
		return "Selamat Pagi";
	} else if (hour >= 11 && hour < 15) {
		return "Selamat Siang";
	} else if (hour >= 15 && hour < 18) {
		return "Selamat Sore";
	} else {
		return "Selamat Malam";
	}
}

// Random delay between 2-8 seconds to avoid blocking
export function getRandomDelay(): number {
	return Math.floor(Math.random() * 6000) + 2000; // 2-8 seconds
}

// Sleep function
export function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
