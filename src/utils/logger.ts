type Level = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'STEP';

const COLORS: Record<Level, string> = {
  INFO: '\x1b[36m',
  WARN: '\x1b[33m',
  ERROR: '\x1b[31m',
  DEBUG: '\x1b[90m',
  STEP: '\x1b[35m',
};
const RESET = '\x1b[0m';

function format(level: Level, scope: string, message: string): string {
  const ts = new Date().toISOString();
  return `${COLORS[level]}[${ts}] [${level}] [${scope}]${RESET} ${message}`;
}

export class Logger {
  constructor(private readonly scope: string) {}

  info(msg: string): void {
    console.log(format('INFO', this.scope, msg));
  }
  warn(msg: string): void {
    console.warn(format('WARN', this.scope, msg));
  }
  error(msg: string): void {
    console.error(format('ERROR', this.scope, msg));
  }
  debug(msg: string): void {
    if (process.env.DEBUG) console.log(format('DEBUG', this.scope, msg));
  }
  step(msg: string): void {
    console.log(format('STEP', this.scope, `▶ ${msg}`));
  }
}

export const logger = (scope: string): Logger => new Logger(scope);
