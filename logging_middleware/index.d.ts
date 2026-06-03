type Stack = "backend" | "frontend";
type Level = "debug" | "info" | "warn" | "error" | "fatal";
type BackendPackage = "cache" | "controller" | "cron_job" | "db" | "domain" | "handler" | "repository" | "route" | "service";
type SharedPackage = "auth" | "config" | "middleware" | "utils";
type Package = BackendPackage | SharedPackage;
export declare function Log(stack: Stack, level: Level, pkg: Package, message: string): Promise<void>;
export {};
