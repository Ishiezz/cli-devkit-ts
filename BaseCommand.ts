import chalk from "chalk";

export interface CommandOption {
    flags: string;
    description: string;
    defaultValue?: string;
}

export abstract class BaseCommand {
    public readonly name: string;
    public readonly description: string;
    public readonly args: string;
    public readonly options: CommandOption[];

    constructor(name: string, description: string, args: string = "", options: CommandOption[] = []) {
        this.name = name;
        this.description = description;
        this.args = args;
        this.options = options;
    }

    abstract execute(...args: any[]): Promise<void> | void;

    validate(...args: any[]): boolean {
        return true;
    }

    protected success(msg: string): void {
        console.log(chalk.green("✔ ") + msg);
    }

    protected error(msg: string): void {
        console.log(chalk.red("✖ ") + chalk.red.bold("Error: ") + msg);
    }

    protected info(msg: string): void {
        console.log(chalk.cyan("ℹ ") + msg);
    }

    protected warn(msg: string): void {
        console.log(chalk.yellow("⚠ ") + msg);
    }

    protected divider(): void {
        console.log(chalk.gray("  ─────────────────────────────────"));
    }
}
