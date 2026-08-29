from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from auth_utils import hash_password, verify_password, create_access_token, exchange_google_code, get_current_user_id

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.UserResponse)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered")
    
    new_user = models.User(
        email=user_in.email,
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name,
        auth_provider=models.AuthProvider.LOCAL
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=schemas.Token)
def login(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if not user or not user.hashed_password or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return schemas.Token(access_token=access_token, token_type="bearer")

@router.get("/google/callback")
def google_callback(code: str, response: Response, db: Session = Depends(get_db)):
    google_user = exchange_google_code(code)
    email = google_user.get("email")
    google_id = google_user.get("id")
    full_name = google_user.get("name", "Google User")
    avatar_url = google_user.get("picture")

    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        user = models.User(
            email=email,
            full_name=full_name,
            avatar_url=avatar_url,
            google_id=google_id,
            auth_provider=models.AuthProvider.GOOGLE
        )
        db.add(user)
    else:
        user.google_id = google_id
        if avatar_url:
            user.avatar_url = avatar_url

    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": str(user.id)})
    response.set_cookie(key="access_token", value=f"Bearer {token}", httponly=True, samesite="lax")
    return {"message": "Google Authentication Successful", "access_token": token, "user": {"id": user.id, "email": user.email, "full_name": user.full_name}}

@router.get("/me", response_model=schemas.UserResponse)
def get_me(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
