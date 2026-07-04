import secrets
import hashlib
from datetime import datetime, timedelta

OTP_EXPIRY_MINUTES = 5


def generate_otp() -> str:
    return f"{secrets.randbelow(900000) + 100000}"


def hash_otp(otp: str) -> str:
    return hashlib.sha256(otp.encode()).hexdigest()


def verify_otp(input_otp: str, stored_hash: str) -> bool:
    return hash_otp(input_otp) == stored_hash


def get_otp_expiry():
    return datetime.utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES)


def is_otp_expired(expiry_time) -> bool:
    if expiry_time is None:
        return True

    return datetime.utcnow() > expiry_time