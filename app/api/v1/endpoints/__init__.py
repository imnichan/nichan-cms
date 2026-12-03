from fastapi import APIRouter

from app.api.v1.endpoints import blog, landing

api_router = APIRouter()
api_router.include_router(blog.router)
api_router.include_router(landing.router)
