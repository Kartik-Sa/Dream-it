from email.message import EmailMessage
import aiosmtplib

from core.config import (
    SMTP_EMAIL,
    SMTP_PASSWORD,
    SMTP_HOST,
    SMTP_PORT,
)

async def send_otp_email(receiver_email: str, otp: str):
    message = EmailMessage()

    message["From"] = SMTP_EMAIL
    message["To"] = receiver_email
    message["Subject"] = "DreamIT Email Verification"

    message.set_content(f"Your OTP is {otp}")

    message.add_alternative(
        f"""
        <html>
            <body>
                <h2>DreamIT Email Verification</h2>
                <h1>{otp}</h1>
            </body>
        </html>
        """,
        subtype="html",
    )

    smtp = aiosmtplib.SMTP(
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        use_tls=True,
    )

    await smtp.connect()

    await smtp.login(SMTP_EMAIL.strip(), SMTP_PASSWORD.strip())

    await smtp.send_message(message)

    await smtp.quit()