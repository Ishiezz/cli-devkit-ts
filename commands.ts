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

