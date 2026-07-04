import secrets

from sqlalchemy.orm import Session
from fastapi import HTTPException, Response
from pydantic import EmailStr
from models import User
from schemas import SignupRequest

from core.security import hash_password
from core.email import send_otp_email

from services.otp_service import (
    generate_otp,
    hash_otp,
    get_otp_expiry
)
from core.security import (
    verify_password,
    create_access_token
)

from services.otp_service import (
    verify_otp,
    is_otp_expired
)

from schemas import (
    VerifyOTPRequest,
    LoginRequest
)

async def signup_user(
    request: SignupRequest,
    db: Session
):
    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Generate OTP first."
        )

    if user.is_verified:
        raise HTTPException(
            status_code=400,
            detail="Account already exists."
        )

    # OTP still exists → user never verified it
    if user.otp_hash is not None:
        raise HTTPException(
            status_code=400,
            detail="Verify your email first."
        )

    user.name = f"{request.Fname} {request.Lname}"
    user.hashed_password = hash_password(request.password)
    user.is_verified = True

    db.commit()
    db.refresh(user)

    return {
        "message": "Account created successfully."
    }


async def verify_user_otp(
    request: VerifyOTPRequest,
    db: Session
):
    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user.is_verified:
        return {
            "message": "Email already verified."
        }

    if is_otp_expired(user.otp_expiry):
        raise HTTPException(
            status_code=400,
            detail="OTP expired."
        )

    if not verify_otp(request.otp, user.otp_hash):
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    # OTP successfully verified.
    # Remove OTP so signup knows verification succeeded.
    user.otp_hash = None
    user.otp_expiry = None

    db.commit()

    return {
        "message": "OTP verified successfully."
    }

async def generate_otp_req(request: EmailStr,db: Session):
    user = (
        db.query(User)
        .filter(User.email == request)
        .first()
    )

    if user:

        if user.is_verified:
            raise HTTPException(
                status_code=400,
                detail="Email already registered."
            )

        otp = generate_otp()

        user.otp_hash = hash_otp(otp)
        user.otp_expiry = get_otp_expiry()

        await send_otp_email(user.email, otp)

        db.commit()

        return {
            "message": "OTP sent successfully."
        }
    # create new user only if email doesn't exist
    otp = generate_otp()

    user = User(
        name="",
        email=request,
        hashed_password="",
        otp_hash=hash_otp(otp),
        otp_expiry=get_otp_expiry(),
        is_verified=False
    )

    db.add(user)
    db.commit()

    await send_otp_email(user.email, otp)

    return {
        "message": "OTP has been sent."
    }



async def login_user(
    request: LoginRequest,
    response: Response,
    db: Session
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=404,
            detail="Invalid email or password."
        )

    if not user.is_verified:

        raise HTTPException(
            status_code=403,
            detail="Please verify your email first."
        )

    if not verify_password(
        request.password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token(
        {
            "user_id": user.id,
            "email": user.email
        }
    )
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=False,  # True in production with HTTPS
        samesite="lax",
        max_age=60 * 60,
    )

    return {
        "message":"Logged in successfully."
    }

async def resend_otp(
    email: str,
    db: Session
):

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user.is_verified:

        raise HTTPException(
            status_code=400,
            detail="Email already verified."
        )

    otp = generate_otp()

    user.otp_hash = hash_otp(
        otp
    )

    user.otp_expiry = get_otp_expiry()

    await send_otp_email(
        user.email,
        otp
    )

    db.commit()

    return {

        "message":
        "OTP sent successfully."
    }