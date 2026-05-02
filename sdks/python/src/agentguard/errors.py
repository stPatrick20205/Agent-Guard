class AgentGuardError(Exception):
    pass


class AgentGuardAuthError(AgentGuardError):
    status_code: int = 401

    def __init__(self, message: str = "Invalid or missing API key") -> None:
        super().__init__(message)


class AgentGuardNetworkError(AgentGuardError):
    def __init__(self, message: str, cause: BaseException | None = None) -> None:
        super().__init__(message)
        self.__cause__ = cause


class AgentGuardServerError(AgentGuardError):
    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
