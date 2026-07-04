from fastapi import APIRouter, Depends, Response, Body
from pydantic import EmailStr
from sqlalchemy.orm import Session

from database import get_db

from schemas import (
    SignupRequest,
    VerifyOTPRequest,
    LoginRequest, GenerateOTPRequest
)

from services.auth_service import (
    signup_user,
    verify_user_otp,
    login_user,
    resend_otp,
    generate_otp_req,
)
from core.auth import get_current_user
from models import User

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/signup")
async def signup(
    request: SignupRequest,
    db: Session = Depends(get_db)
):
    return await signup_user(request, db)

@router.post("/generate-otp")
async def generate_otp(
    request: GenerateOTPRequest,
    db: Session = Depends(get_db)
):
    return await generate_otp_req(request.email,db)
@router.post("/verify-otp")
async def verify_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):
    return await verify_user_otp(request, db)


@router.post("/login")
async def login(
    request: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    return await login_user(request, response,db)


@router.post("/resend-otp")
async def resend(
    request: GenerateOTPRequest,
    db: Session = Depends(get_db)
):
    return await resend_otp(request.email, db)

@router.get("/me")
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return {

        "id": current_user.id,

        "name": current_user.name,

        "email": current_user.email,

        "verified": current_user.is_verified
    }

@router.post("/logout")
def logout(response: Response):

    response.delete_cookie(
        key="access_token"
    )

    return {
        "message":"Logged out successfully."
    }