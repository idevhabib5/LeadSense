"""
Email service for sending emails to leads.
Uses SMTP for email delivery.
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from typing import Tuple
from app.models import Lead


class EmailService:
    """
    Service for sending emails via SMTP.
    Configure SMTP settings via environment variables.
    """
    
    def __init__(self):
        """Initialize email service with SMTP configuration."""
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.from_email = os.getenv("FROM_EMAIL", self.smtp_username)

    def send_email(
        self,
        lead: Lead,
        subject: str,
        message: str
    ) -> Tuple[bool, str]:
        """
        Send an email to a lead.
        
        Args:
            lead: Lead model instance
            subject: Email subject
            message: Email body
        
        Returns:
            Tuple of (success: bool, message: str)
        """
        if not self.smtp_username or not self.smtp_password:
            return False, "SMTP credentials not configured. Please set SMTP_USERNAME and SMTP_PASSWORD environment variables."

        try:
            # Create message
            msg = MIMEMultipart()
            msg['From'] = self.from_email
            msg['To'] = lead.email
            msg['Subject'] = subject

            # Add body to email
            msg.attach(MIMEText(message, 'plain'))

            # Create SMTP session
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()  # Enable encryption
            server.login(self.smtp_username, self.smtp_password)

            # Send email
            text = msg.as_string()
            server.sendmail(self.from_email, lead.email, text)
            server.quit()

            return True, f"Email sent successfully to {lead.email}"

        except smtplib.SMTPAuthenticationError:
            return False, "SMTP authentication failed. Please check your credentials."
        except smtplib.SMTPException as e:
            return False, f"SMTP error: {str(e)}"
        except Exception as e:
            return False, f"Error sending email: {str(e)}"


# Global email service instance
email_service = EmailService()

