import re
import unicodedata

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.blog import Post
from app.schemas.blog import PostCreate, PostResponse, PostUpdate

router = APIRouter(prefix="/posts", tags=["Blog"])


def _generate_slug(title: str) -> str:
    normalized_title = unicodedata.normalize("NFKD", title)
    ascii_title = normalized_title.encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_title).strip("-")
    return slug or "post"


@router.post(
    "/",
    response_model=PostResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_post(post_in: PostCreate, db: Session = Depends(get_db)) -> Post:
    post_data = post_in.model_dump(exclude={"slug"})
    slug = post_in.slug or _generate_slug(post_in.title)
    if db.query(Post).filter(Post.slug == slug).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una publicación con ese slug",
        )

    post = Post(**post_data, slug=slug)
    db.add(post)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una publicación con ese slug",
        ) from exc
    db.refresh(post)
    return post


@router.get("/", response_model=list[PostResponse])
def list_posts(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1),
    only_published: bool = True,
    db: Session = Depends(get_db),
) -> list[Post]:
    posts_query = db.query(Post)
    if only_published:
        posts_query = posts_query.filter(Post.is_published.is_(True))
    return posts_query.offset(skip).limit(limit).all()


@router.get("/{post_id}", response_model=PostResponse)
def get_post(post_id: int, db: Session = Depends(get_db)) -> Post:
    post = db.query(Post).filter(Post.id == post_id).first()
    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada",
        )
    return post


@router.put("/{post_id}", response_model=PostResponse)
def update_post(
    post_id: int,
    post_in: PostUpdate,
    db: Session = Depends(get_db),
) -> Post:
    post = db.query(Post).filter(Post.id == post_id).first()
    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada",
        )

    for field, value in post_in.model_dump(exclude_unset=True).items():
        setattr(post, field, value)

    db.commit()
    db.refresh(post)
    return post


@router.delete("/{post_id}", response_model=dict[str, str])
def delete_post(post_id: int, db: Session = Depends(get_db)) -> dict[str, str]:
    post = db.query(Post).filter(Post.id == post_id).first()
    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada",
        )
    db.delete(post)
    db.commit()
    return {"message": "Publicación eliminada correctamente"}
