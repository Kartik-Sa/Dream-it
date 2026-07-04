from fastapi import Depends, HTTPException, status, Cookie
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from database import get_db
from models import User
from core.security import verify_token



def get_current_user(
    access_token:str = Cookie(None),
    db: Session = Depends(get_db)
):
    if access_token is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )


    payload = verify_token(access_token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user = db.query(User).filter(
        User.id == payload["user_id"]
    ).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user