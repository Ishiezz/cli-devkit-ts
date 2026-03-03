import axios from "axios";

export abstract class ApiService {
    protected readonly baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    protected async get<T>(endpoint: string): Promise<T> {
        try {
            const resp = await axios.get<T>(`${this.baseUrl}${endpoint}`, {
                headers: { "User-Agent": "mycli/1.0" },
                timeout: 10000,
            });
            return resp.data;
        } catch (err: any) {
            if (err.response) throw new Error(`API ${err.response.status}: ${err.response.statusText}`);
            if (err.request) throw new Error("Network error — check your internet connection.");
            throw new Error(err.message);
        }
    }
}

interface GitHubUser {
    login: string;
    name: string | null;
    bio: string | null;
    public_repos: number;
    followers: number;
    following: number;
    html_url: string;
    created_at: string;
}

export class GitHubService extends ApiService {
    constructor() {
        super("https://api.github.com");
    }

    async fetchUser(username: string): Promise<GitHubUser> {
        return this.get<GitHubUser>(`/users/${username}`);
    }
}

interface GeoResult {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
}

interface GeoResponse {
    results?: GeoResult[];
}

interface OpenMeteoWeather {
    current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        wind_speed_10m: number;
        weather_code: number;
    };
}

export class WeatherService extends ApiService {
    constructor() {
        super("https://api.open-meteo.com");
    }

    private weatherCodeToDesc(code: number): string {
        const descriptions: Record<number, string> = {
            0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
            45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Drizzle",
            55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
            71: "Light snow", 73: "Snow", 75: "Heavy snow", 80: "Light showers",
            81: "Showers", 82: "Heavy showers", 95: "Thunderstorm",
        };
        return descriptions[code] || "Unknown";
    }

    async fetchWeather(city: string) {
        const geoResp = await axios.get<GeoResponse>(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );

        if (!geoResp.data.results || geoResp.data.results.length === 0) {
            throw new Error(`City "${city}" not found.`);
        }

        const loc = geoResp.data.results[0];
        const weather = await this.get<OpenMeteoWeather>(
            `/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`
        );

        const c = weather.current;
        const tempF = Math.round(c.temperature_2m * 9 / 5 + 32);

        return {
            city: loc.name,
            country: loc.country,
            tempC: String(c.temperature_2m),
            tempF: String(tempF),
            feelsLike: String(c.apparent_temperature),
            humidity: String(c.relative_humidity_2m),
            desc: this.weatherCodeToDesc(c.weather_code),
            wind: String(c.wind_speed_10m),
        };
    }
}

interface JokeResponse {
    type: "single" | "twopart";
    joke?: string;
    setup?: string;
    delivery?: string;
    category: string;
}

export class JokeService extends ApiService {
    constructor() {
        super("https://v2.jokeapi.dev");
    }

    async fetchJoke(): Promise<JokeResponse> {
        return this.get<JokeResponse>("/joke/Programming?type=twopart,single");
    }
}
