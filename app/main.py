from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.endpoints import blog, landing
from app.core.config import settings
from app.db.session import engine
from app.models import Base


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="NichanCMS API",
    description=(
        "NichanCMS API - Sistema de gestión de contenidos para Blog y Landing "
        "Page Profesional"
    ),
    version="1.0.0",
    openapi_tags=[
        {
            "name": "Blog",
            "description": "Operaciones CRUD para las publicaciones del Blog.",
        },
        {
            "name": "Landing",
            "description": "Operaciones CRUD para las secciones de la Landing Page.",
        },
    ],
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(blog.router, prefix=settings.API_V1_STR)
app.include_router(landing.router, prefix=settings.API_V1_STR)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "project": "NichanCMS API"}
