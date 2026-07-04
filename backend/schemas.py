from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    Fname:str
    Lname:str
    email: EmailStr
    password: str = Field(min_length=8)


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)

class GenerateOTPRequest(BaseModel):
    email: EmailStr
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class MessageResponse(BaseModel):
    message: str