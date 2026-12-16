from fastapi import FastAPI

app = FastAPI(title="Reclaim API")

@app.get("/")
def home():
    return { "health": "ok"}
