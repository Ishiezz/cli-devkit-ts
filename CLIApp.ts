import { Command as CommanderCommand } from "commander";
import chalk from "chalk";
import { BaseCommand } from "./BaseCommand";

export class CLIApp {
    private program: CommanderCommand;
    private registeredCommands: Map<string, BaseCommand>;
    private appVersion: string;

    constructor(name: string, version: string, description: string) {
        this.program = new CommanderCommand();
        this.registeredCommands = new Map();
        this.appVersion = version;

        this.program
            .name(name)
            .version(version, "-v, --version", "Show CLI version")
            .description(description);
    }

    register(command: BaseCommand): CLIApp {
        this.registeredCommands.set(command.name, command);

        const cmd = this.program
            .command(`${command.name} ${command.args}`)
            .description(command.description);

        for (const opt of command.options) {
            cmd.option(opt.flags, opt.description, opt.defaultValue);
        }

        cmd.action((...args: any[]) => {
            command.execute(...args);
        });

        return this;
    }

    private showBanner(): void {
        console.log();
        console.log(chalk.bold.cyan("  ╔═══════════════════════════════════════════╗"));
        console.log(chalk.bold.cyan("  ║") + chalk.bold.white("         🚀  MyCLI DevKit v" + this.appVersion + "            ") + chalk.bold.cyan("║"));
        console.log(chalk.bold.cyan("  ║") + chalk.gray("    Your developer Swiss Army knife 🔧     ") + chalk.bold.cyan("║"));
        console.log(chalk.bold.cyan("  ╚═══════════════════════════════════════════╝"));
        console.log();
        console.log(chalk.gray("  Run ") + chalk.yellow("mycli --help") + chalk.gray(" to see all commands."));
        console.log();
    }

    run(argv: string[] = process.argv): void {
        if (argv.length <= 2) {
            this.showBanner();
            this.program.outputHelp();
            return;
        }
        this.program.parse(argv);
    }
}
