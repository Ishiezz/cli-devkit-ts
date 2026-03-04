#!/usr/bin/env node

import { CLIApp } from "./CLIApp";
import {
    GitHubCommand,
    WeatherCommand,
    JokeCommand,
    PasswordCommand,
    HashCommand,
    ColorCommand,
    CountdownCommand,
    AgeCommand,
    DiceCommand,
    FlipCommand,
    EncodeCommand,
    DecodeCommand,
} from "./commands";

const app = new CLIApp(
    "mycli",
    "1.0.0",
    "🔧 MyCLI DevKit — A developer's Swiss Army knife"
);

app
    .register(new GitHubCommand())
    .register(new WeatherCommand())
    .register(new JokeCommand())
    .register(new PasswordCommand())
    .register(new HashCommand())
    .register(new ColorCommand())
    .register(new EncodeCommand())
    .register(new DecodeCommand())
    .register(new CountdownCommand())
    .register(new AgeCommand())
    .register(new DiceCommand())
    .register(new FlipCommand());

app.run();
