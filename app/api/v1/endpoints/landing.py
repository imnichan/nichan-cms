from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.landing import Section
from app.schemas.landing import SectionCreate, SectionResponse, SectionUpdate

router = APIRouter(prefix="/sections", tags=["Landing"])


@router.post(
    "/",
    response_model=SectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_section(
    section_in: SectionCreate,
    db: Session = Depends(get_db),
) -> Section:
    if db.query(Section).filter(Section.key_name == section_in.key_name).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una sección con esta clave",
        )

    section = Section(**section_in.model_dump())
    db.add(section)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una sección con esta clave",
        ) from exc
    db.refresh(section)
    return section


@router.get("/", response_model=list[SectionResponse])
def list_sections(
    only_active: bool = True,
    db: Session = Depends(get_db),
) -> list[Section]:
    sections_query = db.query(Section)
    if only_active:
        sections_query = sections_query.filter(Section.is_active.is_(True))
    return sections_query.order_by(Section.order.asc()).all()


@router.get("/by-key/{key_name}", response_model=SectionResponse)
def get_section_by_key(
    key_name: str,
    db: Session = Depends(get_db),
) -> Section:
    section = db.query(Section).filter(Section.key_name == key_name).first()
    if section is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sección no encontrada",
        )
    return section


@router.get("/{section_id}", response_model=SectionResponse)
def get_section(section_id: int, db: Session = Depends(get_db)) -> Section:
    section = db.query(Section).filter(Section.id == section_id).first()
    if section is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sección no encontrada",
        )
    return section


@router.put("/{section_id}", response_model=SectionResponse)
def update_section(
    section_id: int,
    section_in: SectionUpdate,
    db: Session = Depends(get_db),
) -> Section:
    section = db.query(Section).filter(Section.id == section_id).first()
    if section is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sección no encontrada",
        )

    for field, value in section_in.model_dump(exclude_unset=True).items():
        setattr(section, field, value)

    db.commit()
    db.refresh(section)
    return section


@router.delete("/{section_id}", response_model=dict[str, str])
def delete_section(
    section_id: int,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    section = db.query(Section).filter(Section.id == section_id).first()
    if section is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sección no encontrada",
        )
    db.delete(section)
    db.commit()
    return {"message": "Sección eliminada correctamente"}
