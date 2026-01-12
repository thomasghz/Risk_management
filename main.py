"""
Government Risk Management System - Main Application
FastAPI application entry point
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database.base import engine, get_db, Base
from database.models import User, Entity, Role
from auth.security import get_current_active_user, create_access_token, get_user_entity_id
from modules.admin.user_service import UserService
from modules.admin.entity_service import EntityService
from modules.workflow.workflow_service import WorkflowService
from modules.risk_register.risk_register_service import RiskRegisterService
from schemas.common import UserCreate, EntityCreate, UserResponse, EntityResponse
from schemas.workflow import WorkflowActionCreate, WorkflowActionResponse
from schemas.risk_register import RiskRegisterCreate, RiskRegisterResponse
from pydantic import BaseModel
from datetime import timedelta
from database.base import settings

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Government Risk Management System",
    description="Multi-tenant risk management platform for government entities",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# AUTHENTICATION ROUTES
# ============================================================================

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


@app.post("/api/auth/login", response_model=TokenResponse)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    """User login"""
    user = UserService.authenticate_user(db, credentials.username, credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@app.get("/api/auth/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    """Get current user information"""
    return UserResponse.model_validate(current_user)


# ============================================================================
# ADMINISTRATOR ROUTES
# ============================================================================

@app.post("/api/admin/entities", response_model=EntityResponse)
def create_entity(
    entity_data: EntityCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new government entity (Administrator only)"""
    # Check if user is administrator
    if not UserService.has_role(db, current_user.id, Role.ADMINISTRATOR):
        raise HTTPException(status_code=403, detail="Administrator access required")
    
    entity = EntityService.create_entity(db, entity_data, current_user.id)
    return EntityResponse.model_validate(entity)


@app.get("/api/admin/entities", response_model=list[EntityResponse])
def list_entities(
    active_only: bool = True,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """List all entities"""
    entities = EntityService.list_entities(db, active_only)
    return [EntityResponse.model_validate(e) for e in entities]


@app.post("/api/admin/users", response_model=UserResponse)
def create_user(
    user_data: UserCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new user (Administrator only)"""
    if not UserService.has_role(db, current_user.id, Role.ADMINISTRATOR):
        raise HTTPException(status_code=403, detail="Administrator access required")
    
    user = UserService.create_user(db, user_data, current_user.id)
    return UserResponse.model_validate(user)


# ============================================================================
# RISK REGISTER ROUTES
# ============================================================================

@app.post("/api/risk-registers", response_model=RiskRegisterResponse)
def create_risk_register(
    register_data: RiskRegisterCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new risk register"""
    entity_id = get_user_entity_id(current_user)
    register = RiskRegisterService.create_risk_register(
        db, register_data, entity_id, current_user.id
    )
    return RiskRegisterResponse.model_validate(register)


@app.get("/api/risk-registers", response_model=list[RiskRegisterResponse])
def list_risk_registers(
    period_year: int = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """List risk registers for user's entity"""
    entity_id = get_user_entity_id(current_user)
    registers = RiskRegisterService.list_risk_registers(db, entity_id, period_year)
    return [RiskRegisterResponse.model_validate(r) for r in registers]


@app.get("/api/risk-registers/{register_id}", response_model=RiskRegisterResponse)
def get_risk_register(
    register_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get a risk register"""
    entity_id = get_user_entity_id(current_user)
    register = RiskRegisterService.get_risk_register(db, register_id, entity_id)
    if not register:
        raise HTTPException(status_code=404, detail="Risk register not found")
    return RiskRegisterResponse.model_validate(register)


# ============================================================================
# WORKFLOW ROUTES
# ============================================================================

@app.post("/api/workflow/actions", response_model=WorkflowActionResponse)
def create_workflow_action(
    action_data: WorkflowActionCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a workflow action (submit, approve, return)"""
    entity_id = get_user_entity_id(current_user)
    
    workflow_action, error = WorkflowService.create_workflow_action(
        db, action_data, current_user.id, entity_id
    )
    
    if error:
        raise HTTPException(status_code=400, detail=error)
    
    return WorkflowActionResponse.model_validate(workflow_action)


@app.get("/api/workflow/risk-registers/{register_id}/history")
def get_workflow_history(
    register_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get workflow history for a risk register"""
    entity_id = get_user_entity_id(current_user)
    
    # Verify access
    register = RiskRegisterService.get_risk_register(db, register_id, entity_id)
    if not register:
        raise HTTPException(status_code=404, detail="Risk register not found")
    
    history = WorkflowService.get_workflow_history(db, register_id)
    return [WorkflowActionResponse.model_validate(action) for action in history]


# ============================================================================
# HEALTH CHECK
# ============================================================================

@app.get("/")
def root():
    """Root endpoint"""
    return {
        "message": "Government Risk Management System API",
        "version": "1.0.0",
        "status": "operational"
    }


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Health check endpoint"""
    try:
        # Test database connection
        db.execute("SELECT 1")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}
