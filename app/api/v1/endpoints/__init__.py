from fastapi import APIRouter

from app.api.v1.endpoints import landing

api_router = APIRouter()
api_router.include_router(landing.router)
