import chalk from "chalk";
import crypto from "crypto";
import { BaseCommand } from "./BaseCommand";
import { GitHubService, WeatherService, JokeService } from "./services";

export class GitHubCommand extends BaseCommand {
    private svc = new GitHubService();

    constructor() {
        super("github", "Fetch a GitHub user profile card", "<username>");
    }

    validate(username: string): boolean {
        if (!username || !username.trim()) {
            this.error("Please provide a GitHub username.");
            return false;
        }
        return true;
    }

    async execute(username: string): Promise<void> {
        if (!this.validate(username)) return;
        this.info(`Looking up ${chalk.bold(username)} on GitHub...`);
        try {
            const u = await this.svc.fetchUser(username);
            const joined = new Date(u.created_at).toLocaleDateString();
            console.log();
            console.log(chalk.bold.cyan("  ┌──────────────── GitHub ────────────────┐"));
            console.log(`  │  👤  ${chalk.bold.white(u.name || u.login)}`);
            console.log(`  │  🔗  ${chalk.blue(u.html_url)}`);
            if (u.bio) console.log(`  │  📝  ${chalk.italic.gray(u.bio.substring(0, 40))}`);
            console.log(`  │  📦  Repos: ${chalk.yellow(String(u.public_repos))}   👥 Followers: ${chalk.green(String(u.followers))}   Following: ${chalk.green(String(u.following))}`);
            console.log(`  │  📅  Joined: ${chalk.gray(joined)}`);
            console.log(chalk.bold.cyan("  └─────────────────────────────────────────┘"));
            console.log();
        } catch (e: any) {
            this.error(e.message);
        }
    }
}

export class WeatherCommand extends BaseCommand {
    private svc = new WeatherService();

    constructor() {
        super("weather", "Get current weather for any city", "<city>");
    }

    validate(city: string): boolean {
        if (!city || !city.trim()) {
            this.error("Please provide a city name.");
            return false;
        }
        return true;
    }

    async execute(city: string): Promise<void> {
        if (!this.validate(city)) return;
        this.info(`Checking weather in ${chalk.bold(city)}...`);
        try {
            const w = await this.svc.fetchWeather(city);
            console.log();
            console.log(chalk.bold.yellow("  ☀️  Weather Report"));
            this.divider();
            console.log(`  📍  ${chalk.bold.white(w.city)}, ${w.country}`);
            console.log(`  🌡️   ${chalk.green(w.tempC + "°C")} / ${chalk.blue(w.tempF + "°F")}  (feels like ${chalk.cyan(w.feelsLike + "°C")})`);
            console.log(`  🌤️   ${chalk.white(w.desc)}`);
            console.log(`  💧  Humidity: ${chalk.blue(w.humidity + "%")}   💨 Wind: ${chalk.gray(w.wind + " km/h")}`);
            this.divider();
            console.log();
        } catch (e: any) {
            this.error(e.message);
        }
    }
}

export class JokeCommand extends BaseCommand {
    private svc = new JokeService();

    constructor() {
        super("joke", "Get a random programming joke 😂");
    }

    async execute(): Promise<void> {
        this.info("Fetching a programming joke...");
        try {
            const j = await this.svc.fetchJoke();
            console.log();
            if (j.type === "single") {
                console.log(chalk.white(`  😂  ${j.joke}`));
            } else {
                console.log(chalk.white(`  🤔  ${j.setup}`));
                console.log(chalk.green.bold(`  😂  ${j.delivery}`));
            }
            console.log(chalk.gray(`  [${j.category}]`));
            console.log();
        } catch (e: any) {
            this.error(e.message);
        }
    }
}

export class PasswordCommand extends BaseCommand {
    constructor() {
        super("password", "Generate a secure random password", "[length]", [
            { flags: "--no-symbols", description: "Exclude special characters" },
            { flags: "--no-numbers", description: "Exclude numbers" },
        ]);
    }

    validate(length: string): boolean {
        const n = Number(length);
        if (length && (isNaN(n) || n < 4 || n > 128)) {
            this.error("Length must be a number between 4 and 128.");
            return false;
        }
        return true;
    }

    execute(length: string, options: any): void {
        if (!this.validate(length)) return;
        const len = Number(length) || 16;

        let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (options.numbers !== false) chars += "0123456789";
        if (options.symbols !== false) chars += "!@#$%^&*_+-=?";

        let pw = "";
        const bytes = crypto.randomBytes(len);
        for (let i = 0; i < len; i++) {
            pw += chars[bytes[i] % chars.length];
        }

        console.log();
        console.log(chalk.bold.white("  🔐 Generated Password:"));
        console.log(`  ${chalk.green.bold(pw)}`);
        console.log(chalk.gray(`  Length: ${len} characters`));
        console.log();
    }
}

export class HashCommand extends BaseCommand {
    constructor() {
        super("hash", "Hash text using md5, sha1, or sha256", "<text>", [
            { flags: "-a, --algorithm <algo>", description: "Algorithm: md5 | sha1 | sha256", defaultValue: "sha256" },
        ]);
    }

    validate(text: string): boolean {
        if (!text || !text.trim()) {
            this.error("Please provide text to hash.");
            return false;
        }
        return true;
    }

    execute(text: string, options: { algorithm: string }): void {
        if (!this.validate(text)) return;
        const algo = options.algorithm || "sha256";
        const valid = ["md5", "sha1", "sha256"];
        if (!valid.includes(algo)) {
            this.error(`Unsupported algorithm. Choose from: ${valid.join(", ")}`);
            return;
        }

        const hash = crypto.createHash(algo).update(text).digest("hex");
        console.log();
        console.log(chalk.bold.white(`  #️⃣   Hash (${chalk.yellow(algo.toUpperCase())})`));
        this.divider();
        console.log(`  Input:  ${chalk.cyan(text)}`);
        console.log(`  Hash:   ${chalk.green(hash)}`);
        this.divider();
        console.log();
    }
}

export class ColorCommand extends BaseCommand {
    constructor() {
        super("color", "Preview a color from a hex code", "<hex>");
    }

    validate(hex: string): boolean {
        const clean = hex.replace("#", "");
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
            this.error("Please provide a valid 6-digit hex color (e.g. ff6347 or #ff6347).");
            return false;
        }
        return true;
    }

    execute(hex: string): void {
        if (!this.validate(hex)) return;
        const clean = hex.replace("#", "");
        const r = parseInt(clean.substring(0, 2), 16);
        const g = parseInt(clean.substring(2, 4), 16);
        const b = parseInt(clean.substring(4, 6), 16);

        const swatch = chalk.bgRgb(r, g, b)("          ");

        console.log();
        console.log(chalk.bold.white("  🎨 Color Preview"));
        this.divider();
        console.log(`  Hex:   ${chalk.hex(clean).bold("#" + clean.toUpperCase())}`);
        console.log(`  RGB:   ${chalk.white(`(${r}, ${g}, ${b})`)}`);
        console.log(`  Swatch: ${swatch} ${swatch} ${swatch}`);
        this.divider();
        console.log();
    }
}

export class CountdownCommand extends BaseCommand {
    constructor() {
        super("countdown", "Start a countdown timer", "<seconds>");
    }

    validate(seconds: string): boolean {
        const n = Number(seconds);
        if (isNaN(n) || n <= 0 || n > 3600) {
            this.error("Please provide a number between 1 and 3600.");
            return false;
        }
        return true;
    }

    async execute(seconds: string): Promise<void> {
        if (!this.validate(seconds)) return;
        let remaining = Number(seconds);

        this.info(`Starting ${chalk.bold(seconds)}s countdown...`);
        console.log();

        while (remaining > 0) {
            const mins = Math.floor(remaining / 60);
            const secs = remaining % 60;
            const display = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

            process.stdout.write(chalk.bold.yellow(`\r  ⏳  ${display}  `));
            await this.sleep(1000);
            remaining--;
        }

        process.stdout.write(chalk.bold.green(`\r  🎉  00:00  — Time's up!          \n`));
        console.log();
    }

    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export class AgeCommand extends BaseCommand {
    constructor() {
        super("age", "Calculate exact age from a birthdate", "<YYYY-MM-DD>");
    }

    validate(date: string): boolean {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            this.error("Date format must be YYYY-MM-DD (e.g. 2000-05-15).");
            return false;
        }
        const d = new Date(date);
        if (isNaN(d.getTime()) || d > new Date()) {
            this.error("Please provide a valid past date.");
            return false;
        }
        return true;
    }

    execute(date: string): void {
        if (!this.validate(date)) return;

        const birth = new Date(date);
        const now = new Date();

        let years = now.getFullYear() - birth.getFullYear();
        let months = now.getMonth() - birth.getMonth();
        let days = now.getDate() - birth.getDate();

        if (days < 0) {
            months--;
            days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        const totalDays = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));

        console.log();
        console.log(chalk.bold.white("  🎂 Age Calculator"));
        this.divider();
        console.log(`  📅  Birthdate:  ${chalk.cyan(date)}`);
        console.log(`  🎈  Age:        ${chalk.green.bold(`${years} years, ${months} months, ${days} days`)}`);
        console.log(`  📊  Total days: ${chalk.yellow(String(totalDays))}`);
        this.divider();
        console.log();
    }
}

export class DiceCommand extends BaseCommand {
    constructor() {
        super("dice", "Roll a dice (default 6 sides)", "[sides]", [
            { flags: "-c, --count <n>", description: "Number of dice to roll", defaultValue: "1" },
        ]);
    }

    validate(sides: string): boolean {
        if (sides && (isNaN(Number(sides)) || Number(sides) < 2)) {
            this.error("Sides must be a number ≥ 2.");
            return false;
        }
        return true;
    }

    execute(sides: string, options: { count: string }): void {
        if (!this.validate(sides)) return;
        const s = Number(sides) || 6;
        const count = Math.min(Number(options.count) || 1, 20);

        const results: number[] = [];
        for (let i = 0; i < count; i++) {
            results.push(Math.floor(Math.random() * s) + 1);
        }

        console.log();
        console.log(chalk.bold.white(`  🎲 Rolling ${count} × d${s}...`));
        console.log(`  Results: ${results.map((r) => chalk.bold.magenta(String(r))).join("  ")}`);
        if (count > 1) {
            console.log(`  Total:   ${chalk.green.bold(String(results.reduce((a, b) => a + b, 0)))}`);
        }
        console.log();
    }
}

export class FlipCommand extends BaseCommand {
    constructor() {
        super("flip", "Flip a coin — Heads or Tails?");
    }

    execute(): void {
        const result = Math.random() < 0.5 ? "Heads" : "Tails";
        const emoji = result === "Heads" ? "👑" : "🪙";

        console.log();
        console.log(chalk.bold.white("  🪙 Coin Flip"));
        console.log(`  ${emoji}  ${chalk.bold.yellow(result)}!`);
        console.log();
    }
}

export class EncodeCommand extends BaseCommand {
    constructor() {
        super("encode", "Base64 encode a string", "<text>");
    }

    validate(text: string): boolean {
        if (!text || !text.trim()) {
            this.error("Please provide text to encode.");
            return false;
        }
        return true;
    }

    execute(text: string): void {
        if (!this.validate(text)) return;
        const encoded = Buffer.from(text).toString("base64");
        console.log();
        console.log(chalk.bold.white("  🔒 Base64 Encode"));
        console.log(`  Input:   ${chalk.cyan(text)}`);
        console.log(`  Encoded: ${chalk.green.bold(encoded)}`);
        console.log();
    }
}

export class DecodeCommand extends BaseCommand {
    constructor() {
        super("decode", "Base64 decode a string", "<text>");
    }

    validate(text: string): boolean {
        if (!text || !text.trim()) {
            this.error("Please provide text to decode.");
            return false;
        }
        return true;
    }

    execute(text: string): void {
        if (!this.validate(text)) return;
        try {
            const decoded = Buffer.from(text, "base64").toString("utf-8");
            console.log();
            console.log(chalk.bold.white("  🔓 Base64 Decode"));
            console.log(`  Input:   ${chalk.cyan(text)}`);
            console.log(`  Decoded: ${chalk.green.bold(decoded)}`);
            console.log();
        } catch {
            this.error("Invalid Base64 string.");
        }
    }
}
