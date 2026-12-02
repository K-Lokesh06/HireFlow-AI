from pydantic import BaseModel



class UserCreate(BaseModel):

    name: str

    email: str

    password: str

    role: str



class UserLogin(BaseModel):

    email: str

    password: str
    

from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str


class UserLogin(BaseModel):
    email: str
    password: str


class ProfileUpdate(BaseModel):
    name: str
    email: EmailStr


class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str
