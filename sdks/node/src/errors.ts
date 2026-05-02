export class AgentGuardError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "AgentGuardError";
  }
}

export class AgentGuardAuthError extends AgentGuardError {
  readonly statusCode = 401;
  constructor(message = "Invalid or missing API key") {
    super(message);
    this.name = "AgentGuardAuthError";
  }
}

export class AgentGuardNetworkError extends AgentGuardError {
  readonly cause: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "AgentGuardNetworkError";
    this.cause = cause;
  }
}

export class AgentGuardServerError extends AgentGuardError {
  readonly statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "AgentGuardServerError";
    this.statusCode = statusCode;
  }
}
