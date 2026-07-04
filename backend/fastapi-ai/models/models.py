from sqlalchemy import Column, String, Boolean, DateTime, Text, Integer, JSON, ForeignKey
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(String(36), primary_key=True)
    email = Column(String(255), unique=True, nullable=False)
    first_name = Column(String(100))
    last_name = Column(String(100))

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(String(36), primary_key=True)
    title = Column(String(500), nullable=False)
    description = Column(Text)
    severity = Column(String(20), nullable=False)
    status = Column(String(20), default="open")
    source = Column(String(100))
    assignee_id = Column(String(36))
    raw_data = Column(JSON)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(String(36), primary_key=True)
    title = Column(String(500), nullable=False)
    description = Column(Text)
    severity = Column(String(20), nullable=False)
    status = Column(String(20), default="open")
    root_cause = Column(Text)
    impact = Column(Text)
    resolution = Column(Text)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class SecurityLog(Base):
    __tablename__ = "security_logs"
    id = Column(String(36), primary_key=True)
    timestamp = Column(DateTime, default=func.now())
    source = Column(String(100), nullable=False)
    source_ip = Column(String(45))
    dest_ip = Column(String(45))
    event_type = Column(String(50), nullable=False)
    severity = Column(String(20), default="info")
    message = Column(Text, nullable=False)
    raw_log = Column(Text)
