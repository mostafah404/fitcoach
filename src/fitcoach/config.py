"""App settings, read from environment variables (and the local .env file)."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Every setting the app needs, with a type and a safe default.

    pydantic-settings fills each field from the environment variable of the same name
    (case-insensitive): DATABASE_URL -> database_url. Values in .env are used when the
    real environment doesn't set them. Wrong types fail loudly at startup, e.g.
    DEMO_MODE=maybe raises an error instead of silently misbehaving.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///data/fitcoach.db"
    demo_mode: bool = False
    usda_api_key: str = ""
    llm_api_key: str = ""

    # Websites allowed to call this API from a browser (CORS). In .env it is written
    # as JSON: CORS_ORIGINS=["http://localhost:3000","https://fitcoach.vercel.app"]
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]


settings = Settings()
