from fastapi import FastAPI

app = FastAPI(title="ModelFluent")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
