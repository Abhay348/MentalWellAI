"""Prediction, saved assessments, history and deletion."""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.models import Assessment, User
from app.schemas.schemas import AssessmentIn, AssessmentSummary
from app.services import assessment_service as svc
from app.utils.security import get_current_user

router = APIRouter(prefix="/api", tags=["assessments"])


def _model_unavailable(exc: FileNotFoundError):
    return HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc))


@router.post("/predict")
def predict_only(data: AssessmentIn, user: User = Depends(get_current_user)):
    """Preview a prediction WITHOUT saving anything."""
    try:
        return svc.predict_only(data.model_dump())
    except FileNotFoundError as exc:
        raise _model_unavailable(exc)


@router.post("/assessment", status_code=status.HTTP_201_CREATED)
def create_assessment(data: AssessmentIn, user: User = Depends(get_current_user),
                      db: Session = Depends(get_db)):
    """Predict and save the assessment for the logged-in user."""
    try:
        return svc.save_assessment(db, user.id, data.model_dump())
    except FileNotFoundError as exc:
        raise _model_unavailable(exc)


@router.get("/history")
def history(limit: int = Query(100, ge=1, le=500), offset: int = Query(0, ge=0),
            user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    q = db.query(Assessment).filter(Assessment.user_id == user.id)
    total = q.count()
    rows = q.order_by(Assessment.created_at.desc(), Assessment.id.desc()) \
            .offset(offset).limit(limit).all()
    return {"total": total, "items": [AssessmentSummary.model_validate(r) for r in rows]}


def _get_owned(db: Session, user: User, assessment_id: int) -> Assessment:
    a = db.query(Assessment).filter(Assessment.id == assessment_id,
                                    Assessment.user_id == user.id).first()
    if a is None:  # same answer for "missing" and "not yours" so ids can't be probed
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Assessment not found")
    return a


# NOTE: /assessment/latest must be declared before /assessment/{assessment_id}
@router.get("/assessment/latest")
def latest(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    a = db.query(Assessment).filter(Assessment.user_id == user.id) \
          .order_by(Assessment.created_at.desc(), Assessment.id.desc()).first()
    if a is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No assessments yet")
    return svc.result_from_saved(a)


@router.get("/assessment/{assessment_id}")
def get_assessment(assessment_id: int, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    return svc.result_from_saved(_get_owned(db, user, assessment_id))


@router.delete("/assessment/{assessment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assessment(assessment_id: int, user: User = Depends(get_current_user),
                      db: Session = Depends(get_db)):
    db.delete(_get_owned(db, user, assessment_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete("/assessments", status_code=status.HTTP_204_NO_CONTENT)
def delete_all_assessments(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Assessment).filter(Assessment.user_id == user.id).delete()
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
