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

