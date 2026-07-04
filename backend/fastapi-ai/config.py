from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    DATABASE_URL: str = "mysql+asyncmy://soc_user:soc_password@localhost:3306/soc_platform"
    REDIS_URL: str = "redis://localhost:6379"
    RABBITMQ_URL: str = "amqp://soc_user:soc_password@localhost:5672"
    API_KEY: str = "dev-fastapi-api-key"
    LOG_LEVEL: str = "info"

    class Config:
        env_file = ".env"


settings = Settings()
