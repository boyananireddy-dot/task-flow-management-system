
from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import date, datetime
from typing import Optional


# User Registration
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


# User Login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# User Response
class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Authentication Token
class Token(BaseModel):
    access_token: str
    token_type: str


# Task Creation
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "Pending"
    priority: str = "Medium"
    due_date: Optional[date] = None


# Task Update
class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[date] = None


# Task Response
class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    priority: str
    due_date: Optional[date]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
