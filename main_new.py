# Cybersecurity Auditing API Prototype - for Custom Synthetic Data
# File: main.py

# Import necessary libraries
# Import necessary libraries
from fastapi import Depends, FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import List, Dict, Any, Optional
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

import pandas as pd
import numpy as np
import io
import json
import random
import uuid
import os

from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split

from database import (
    get_db, User, AuditResult as DBAuditResult, 
    ComplianceViolation, UploadedFile, SessionLocal
)
from auth import (
    verify_password, get_password_hash, create_access_token,
    get_current_user, get_current_active_user, require_role,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
# Initialize FastAPI app

# Lifespan event handler
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize and cleanup resources"""
    # Startup
    print("Initializing cybersecurity auditor...")
    training_data = SyntheticDataGenerator.generate_log_data(2000)
    training_results = auditor.train_model(training_data)
    print(f"Model trained with accuracy: {training_results['test_accuracy']:.3f}")
    
    yield
    
    # Shutdown
    print("Shutting down...")

# Initialize FastAPI app with lifespan
app = FastAPI(
    title="Cybersecurity Audit API", 
    version="2.0.0",
    lifespan=lifespan
)

# Enable CORS for all origins (for testing purposes)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], #Allows ANY website to access the API
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data Models
#log entry model
class LogEntry(BaseModel):
    timestamp: str
    system_type: str
    user_id: str
    event_type: str
    resource: str
    status: str
    ip_address: str
    risk_flag: Optional[str] = None
    framework_mapping: Optional[str] = None

# Audit report model
class AuditReport(BaseModel):
    total_events: int
    anomalies_detected: int
    risk_score: float
    compliance_violations: List[Dict[str, Any]]
    recommendations: List[str]

# User models
class UserBase(BaseModel):
    username: str
    email: str
    full_name: Optional[str] = None
    role: str  # Administrator, InternalAuditor, ExternalAuditor

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: str
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    username: Optional[str] = None

# Compliance Framework Mapping
class ComplianceFramework:
    """Multi-framework compliance mapping (COBIT, NIST, ISO27001)"""
    
    CONTROLS = {
        # COBIT Controls
        'BAI06': 'Manage Changes',
        'DSS05': 'Manage Security Services',
        
        # NIST Controls
        'DE.CM-7': 'Monitor for Unauthorized Activity',
        'PR.AC-1': 'Identities and Credentials are Managed',
        
        # ISO27001 Controls
        'A.9.2.3': 'Management of Privileged Access Rights',
        'A.12.4.1': 'Event Logging'
    }
    
    EVENT_MAPPINGS = {
        'failed_login': ['PR.AC-1', 'A.9.2.3'],
        'unauthorized_access': ['PR.AC-1', 'DSS05'],
        'privilege_escalation': ['PR.AC-1', 'DSS05'],
        'file_access': ['A.12.4.1', 'DSS05'],
        'system_change': ['BAI06', 'A.12.4.1']
    }

class SyntheticDataGenerator:
    """Generate realistic cybersecurity log data for testing"""
    # Generate synthetic log data
    @staticmethod
    def generate_log_data(num_records: int = 1000) -> pd.DataFrame:
        """Generate synthetic log data"""
        
        users = [f"U{i:03d}" for i in range(1, 21)] #20 users
        services = [f"SVC{i:02d}" for i in range(1, 6)] #5 services
        all_users = users + services
        
        event_types = ['login_success', 'login_failed', 'file_access', 'db_query',
                      'db_update', 'network_request', 'config_change', 
                      'privilege_escalation', 'malware_detected', 'file_delete']
        
        resources = ['PayrollDB', 'HRSystem', 'FinanceDB', 'WebPortal', 'FileServer',
                    'DomainController', 'Firewall01', 'Switch02', 'MailServer', 'CRMApp']
        
        systems = ['Network', 'Database', 'Application', 'OperatingSystem']
        statuses = ['Success', 'Failed', 'Warning']
        
        normal_ips = [f"192.168.{random.randint(1,255)}.{random.randint(1,255)}" for _ in range(50)]
        suspicious_ips = [f"10.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}" for _ in range(20)]
        
        frameworks = ['COBIT:BAI06', 'COBIT:DSS05', 'NIST:DE.CM-7', 'NIST:PR.AC-1',
                     'ISO27001:A.9.2.3', 'ISO27001:A.12.4.1', 'None']
        
        data = []
        base_time = datetime(2024, 4, 1, 6, 0)
        # Generate records
        for i in range(num_records):
            is_anomaly = random.random() < 0.15 #15% anomalies
            
            timestamp = base_time + timedelta(minutes=i*19) #every 19 minutes
            user = random.choice(all_users) #random user/service
            event_type = random.choice(event_types) #random event
            
            if is_anomaly:
                # Suspicious event
                if random.random() < 0.5:
                    event_type = random.choice(['login_failed', 'privilege_escalation', 'malware_detected'])
                ip_address = random.choice(suspicious_ips) #suspicious IP
                status = random.choice(['Failed', 'Warning'])
                risk_flag = 'High'
            else:
                # Normal event
                ip_address = random.choice(normal_ips)
                status = 'Success'
                risk_flag = random.choice(['Low', 'Medium'])
            
            resource = random.choice(resources)
            system_type = random.choice(systems)
            framework = random.choice(frameworks) if random.random() < 0.8 else 'None'
            # create log entry
            data.append({
                'timestamp': timestamp.strftime('%d/%m/%Y %H:%M'), #time format dd/mm/yyyy hh:mm
                'system_type': system_type,
                'user_id': user,
                'event_type': event_type,
                'resource': resource,
                'status': status,
                'ip_address': ip_address,
                'risk_flag': risk_flag,
                'framework_mapping': framework,
                'is_anomaly': 1 if is_anomaly else 0 #label for training
            })
        
        return pd.DataFrame(data)
# Data Preprocessing
def preprocess_uploaded_data(df: pd.DataFrame) -> pd.DataFrame:
    """Preprocess uploaded data to match model expectations"""
    df = df.copy()
    
    # Convert timestamp format
    try:
        df['timestamp'] = pd.to_datetime(df['timestamp'], format='%d/%m/%Y %H:%M').dt.strftime('%Y-%m-%dT%H:%M:%S')
    except:
        try:
            df['timestamp'] = pd.to_datetime(df['timestamp']).dt.strftime('%Y-%m-%dT%H:%M:%S')
        except:
            pass
    
    # Convert status to lowercase
    df['status'] = df['status'].str.lower()
    
    # Map event types to model's vocabulary
    event_mapping = {
        'login_success': 'login',
        'login_failed': 'failed_login',
        'file_access': 'file_access',
        'file_delete': 'file_access',
        'db_query': 'file_access',
        'db_update': 'file_access',
        'network_request': 'login',
        'config_change': 'system_change',
        'privilege_escalation': 'privilege_escalation',
        'malware_detected': 'unauthorized_access'
    }
    
    df['event_type'] = df['event_type'].map(event_mapping).fillna(df['event_type']) #default to original if not mapped
    
    # Map warning to blocked
    df.loc[df['status'] == 'warning', 'status'] = 'blocked'
    
    return df

class CybersecurityAuditor:
    """Main buruein auditing engine with ML capabilities"""
    # Initialize the auditor with model and preprocessors
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)#random forest model with 100 decision trees #random state for same input and output
        self.label_encoders = {}
        self.scaler = StandardScaler()#standardize features by removing the mean and scaling to unit variance
        self.is_trained = False#model training flag
        self.compliance = ComplianceFramework() #compliance framework instance
        
        #Features preparation
    def prepare_features(self, df: pd.DataFrame, is_training: bool = False) -> np.ndarray:
        """Prepare features for ML model"""
        df = df.copy()
        
        # Extract time-based features
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df['hour'] = df['timestamp'].dt.hour
        df['day_of_week'] = df['timestamp'].dt.dayofweek #Monday=0, Sunday=6
        df['is_weekend'] = (df['day_of_week'] >= 5).astype(int) #weekend flag 
        df['is_night'] = ((df['hour'] < 6) | (df['hour'] > 22)).astype(int) #nighttime flag
        
        # Categorical features
        categorical_features = ['user_id', 'event_type', 'resource', 'status', 'system_type']
        
        feature_data = []
        
        for feature in categorical_features:
            if is_training:
                le = LabelEncoder()
                encoded = le.fit_transform(df[feature].astype(str))
                self.label_encoders[feature] = le #save encoded features for later use
            else:
                le = self.label_encoders.get(feature)
                if le:
                    unique_values = set(le.classes_)
                    df[feature] = df[feature].apply(
                        lambda x: x if x in unique_values else le.classes_[0]
                    )
                    encoded = le.transform(df[feature].astype(str))
                else:
                    encoded = np.zeros(len(df))
            
            feature_data.append(encoded)
        
        # Add numerical features
        feature_data.extend([
            df['hour'].values,
            df['day_of_week'].values, 
            df['is_weekend'].values,
            df['is_night'].values
        ])
        
        features = np.column_stack(feature_data)
        
        if is_training:
            features = self.scaler.fit_transform(features)
        else:
            features = self.scaler.transform(features)
            
        return features
    
    def train_model(self, df: pd.DataFrame):
        """Train the anomaly detection model"""
        # Preprocess the training data
        df = preprocess_uploaded_data(df)
        #converting text to numbers
        features = self.prepare_features(df, is_training=True)
        labels = df['is_anomaly'].values
        #Split data 80% train, 20% test
        X_train, X_test, y_train, y_test = train_test_split(
            features, labels, test_size=0.2, random_state=42
        )
        #Results
        #x_train: 1600 samples, n features
        #y_train : 1600 labels
        #x_test: 400 samples, n features
        #y_test: 400 labels
        
        #train RandomForest model
        self.model.fit(X_train, y_train) #fit the model(creates 100 decision trees)
        self.is_trained = True
        
        #Evaluate model
        train_accuracy = self.model.score(X_train, y_train) #train accuracy
        test_accuracy = self.model.score(X_test, y_test) #test accuracy
        
        return {
            'train_accuracy': train_accuracy, #train accuracy
            'test_accuracy': test_accuracy,   #test accuracy
            'feature_importance': self.model.feature_importances_.tolist()
        }
    
    # Predict anomalies in log data
    def predict_anomalies(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Predict anomalies in log data"""
        if not self.is_trained:
            raise ValueError("Model must be trained first")
        
        features = self.prepare_features(df, is_training=False)
        predictions = self.model.predict(features)
        probabilities = self.model.predict_proba(features) #probabilities for each class
        
        # Get risk scores (probability of being an anomaly)
        risk_scores = probabilities[:, 1] if probabilities.shape[1] > 1 else probabilities[:, 0] #handle binary operation
        
        df['anomaly_prediction'] = predictions
        df['risk_score'] = risk_scores
        
        return {
            'total_events': len(df),
            'anomalies_detected': int(predictions.sum()),
            'average_risk_score': float(risk_scores.mean()),
            'max_risk_score': float(risk_scores.max()),
            'anomaly_details': df[df['anomaly_prediction'] == 1].to_dict('records') #list of anomalies
        }
    
    def analyze_compliance(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Map anomalies to compliance framework violations"""
        violations = []
        
        if 'anomaly_prediction' not in df.columns:
            return violations
        
        anomalous_events = df[df['anomaly_prediction'] == 1]
        
        #framework mapping
        for _, event in anomalous_events.iterrows():
            if 'framework_mapping' in event and pd.notna(event['framework_mapping']) and str(event['framework_mapping']) != 'None':
                framework = str(event['framework_mapping'])
                if ':' in framework:
                    control_id = framework.split(':')[1] #get control id after colon
                else:
                    control_id = framework #use whole string if no colon
                    
                violations.append({
                    'control_id': control_id,
                    'control_name': self.compliance.CONTROLS.get(control_id, 'Unknown Control'),
                    'event_type': event['event_type'],
                    'timestamp': str(event['timestamp']),
                    'user_id': event['user_id'],
                    'risk_score': float(event.get('risk_score', 0)),
                    'risk_flag': event.get('risk_flag', 'Unknown'),
                    'description': f"Potential {event.get('risk_flag', 'risk')} violation in {event['event_type']} event"
                })
            else:
                event_type = event['event_type']
                related_controls = self.compliance.EVENT_MAPPINGS.get(event_type, []) #get related controls
                
                for control in related_controls:
                    violations.append({
                        'control_id': control,
                        'control_name': self.compliance.CONTROLS.get(control, 'Unknown'),
                        'event_type': event_type,
                        'timestamp': str(event['timestamp']),
                        'user_id': event['user_id'],
                        'risk_score': float(event.get('risk_score', 0)),
                        'description': f"Potential violation in {event_type} event"
                    })
        
        return violations

# Global auditor instance
auditor = CybersecurityAuditor()
# Startup Event - Train model on synthetic data

# ==================== AUTHENTICATION ENDPOINTS ====================

@app.post("/api/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    
    # Check if username already exists
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email already exists
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Validate role
    valid_roles = ["Administrator", "InternalAuditor", "ExternalAuditor"]
    if user_data.role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Must be one of: {', '.join(valid_roles)}"
        )
    
    # Create new user
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        role=user_data.role,
        is_active=True,
        created_at=datetime.utcnow()
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Convert datetime to string for response
    user_response = UserResponse(
        id=new_user.id,
        username=new_user.username,
        email=new_user.email,
        full_name=new_user.full_name,
        role=new_user.role,
        is_active=new_user.is_active,
        created_at=new_user.created_at.isoformat()
    )
    
    return user_response


@app.post("/api/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login and get access token"""
    
    # Find user
    user = db.query(User).filter(User.username == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account"
        )
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, 
        expires_delta=access_token_expires
    )
    
    user_response = UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        created_at=user.last_login.isoformat() if user.last_login else user.created_at.isoformat()
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_response
    )


@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    """Get current logged-in user information"""
    return UserResponse(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        is_active=current_user.is_active,
        created_at=current_user.created_at.isoformat()
    )


@app.get("/api/users", response_model=List[UserResponse])
async def get_all_users(
    current_user: User = Depends(require_role(["Administrator"])),
    db: Session = Depends(get_db)
):
    """Get all users - Administrator only"""
    users = db.query(User).all()
    return [
        UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at.isoformat()
        )
        for user in users
    ]


@app.delete("/api/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    current_user: User = Depends(require_role(["Administrator"])),
    db: Session = Depends(get_db)
):
    """Delete a user - Administrator only"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prevent deleting yourself
    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    db.delete(user)
    db.commit()
    return None

# ==================== AUDIT HISTORY ENDPOINTS ====================

@app.get("/api/audits")
# add this near the other imports at the top of the file


@app.get("/api/audits/{audit_id}")
async def get_audit_details(
    audit_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get detailed audit results"""
    
    audit = db.query(AuditResult).filter(AuditResult.id == audit_id).first()
    
    if not audit:
        raise HTTPException(status_code=404, detail="Audit not found")
    
    # Check permissions
    if current_user.role != "Administrator" and audit.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get violations
    violations = db.query(ComplianceViolation).filter(
        ComplianceViolation.audit_result_id == audit_id
    ).all()
    
    return {
        "audit": {
            "id": audit.id,
            "filename": audit.filename,
            "total_events": audit.total_events,
            "anomalies_detected": audit.anomalies_detected,
            "average_risk_score": audit.average_risk_score,
            "max_risk_score": audit.max_risk_score,
            "analysis_timestamp": audit.analysis_timestamp.isoformat(),
            "username": audit.user.username,
            "user_email": audit.user.email
        },
        "violations": [
            {
                "control_id": v.control_id,
                "control_name": v.control_name,
                "event_type": v.event_type,
                "user_id": v.user_id_from_log,
                "risk_score": v.risk_score,
                "risk_flag": v.risk_flag,
                "timestamp": v.timestamp,
                "description": v.description
            }
            for v in violations
        ],
        "total_violations": len(violations)
    }
    
# ==================== REPORT GENERATION ENDPOINTS ====================

@app.post("/api/audits/{audit_id}/generate-report")
async def generate_report(
    audit_id: int,
    report_type: str = "JSON",  # JSON, CSV, or PDF (PDF for later)
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Generate and save audit report"""
    
    # Get audit result
    audit = db.query(AuditResult).filter(AuditResult.id == audit_id).first()
    
    if not audit:
        raise HTTPException(status_code=404, detail="Audit not found")
    
    # Check permissions
    if current_user.role != "Administrator" and audit.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get violations
    violations = db.query(ComplianceViolation).filter(
        ComplianceViolation.audit_result_id == audit_id
    ).all()
    
    # Generate report data
    report_data = {
        "audit_id": audit.id,
        "filename": audit.filename,
        "total_events": audit.total_events,
        "anomalies_detected": audit.anomalies_detected,
        "average_risk_score": audit.average_risk_score,
        "max_risk_score": audit.max_risk_score,
        "analysis_timestamp": audit.analysis_timestamp.isoformat(),
        "violations": [
            {
                "control_id": v.control_id,
                "control_name": v.control_name,
                "event_type": v.event_type,
                "user_id": v.user_id_from_log,
                "risk_score": v.risk_score,
                "risk_flag": v.risk_flag,
                "timestamp": v.timestamp
            }
            for v in violations
        ]
    }
    
    # Generate report name
    report_name = f"audit_report_{audit_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.{report_type.lower()}"
    
    # For now, store as JSON string (you can add PDF generation later)
    report_content = json.dumps(report_data, indent=2)
    
    # Save report record to database
    new_report = AuditReport(
        audit_result_id=audit_id,
        user_id=current_user.id,
        report_type=report_type,
        report_name=report_name,
        file_path=None,  # Could save to disk later
        file_size=len(report_content),
        generated_at=datetime.utcnow()
    )
    
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return {
        "message": "Report generated successfully",
        "report_id": new_report.id,
        "report_name": report_name,
        "report_type": report_type,
        "report_data": report_data
    }


@app.get("/api/reports")
async def get_user_reports(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    limit: int = 50
):
    """Get all reports for current user"""
    
    if current_user.role == "Administrator":
        # Admins see all reports
        reports = db.query(AuditReport).order_by(AuditReport.generated_at.desc()).limit(limit).all()
    else:
        # Users see only their own reports
        reports = db.query(AuditReport).filter(
            AuditReport.user_id == current_user.id
        ).order_by(AuditReport.generated_at.desc()).limit(limit).all()
    
    return {
        "total": len(reports),
        "reports": [
            {
                "id": report.id,
                "report_name": report.report_name,
                "report_type": report.report_type,
                "file_size": report.file_size,
                "generated_at": report.generated_at.isoformat(),
                "audit_id": report.audit_result_id,
                "username": report.user.username
            }
            for report in reports
        ]
    }


@app.get("/api/reports/{report_id}")
async def get_report_details(
    report_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get specific report details"""
    
    report = db.query(AuditReport).filter(AuditReport.id == report_id).first()
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Check permissions
    if current_user.role != "Administrator" and report.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return {
        "id": report.id,
        "report_name": report.report_name,
        "report_type": report.report_type,
        "generated_at": report.generated_at.isoformat(),
        "audit_id": report.audit_result_id,
        "username": report.user.username
    }


@app.delete("/api/reports/{report_id}")
async def delete_report(
    report_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete a report"""
    
    report = db.query(AuditReport).filter(AuditReport.id == report_id).first()
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Check permissions
    if current_user.role != "Administrator" and report.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db.delete(report)
    db.commit()
    
    return {"message": "Report deleted successfully"}
    
# API Endpoints
@app.get("/") #response to GET requests at root
async def root():
    return {
        "message": "Cybersecurity Audit API", 
        "version": "1.0.0",
        "authentication": "Required for most endpoints",
        "endpoints": {
            "auth": [
                "POST /api/auth/register",
                "POST /api/auth/login",
                "GET /api/auth/me"
            ],
            "users": [
                "GET /api/users (Admin only)",
                "DELETE /api/users/{user_id} (Admin only)"
            ],
            "audits": [
                "POST /upload-logs (Authenticated)",
                "GET /api/audits (Authenticated)",
                "GET /api/audits/{audit_id} (Authenticated)"
            ],
            "public": [
                "/generate-sample-data",
                "/compliance-report",
                "/health"
            ],
            "all_routes": [
                "/generate-sample-data",
                "/upload-logs",
                "/analyze-logs",
                "/compliance-report",
                "/health"
            ]
        }
    }

@app.get("/generate-sample-data") #Generate sample log data
async def generate_sample_data(num_records: int = 500):
    """Generate sample log data for testing"""
    try:
        sample_data = SyntheticDataGenerator.generate_log_data(num_records)
        sample_data_clean = sample_data.drop('is_anomaly', axis=1)
        
        return {
            "message": f"Generated {len(sample_data_clean)} sample log entries",
            "data": sample_data_clean.to_dict('records')[:10],
            "total_records": len(sample_data_clean)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-logs") #Analyze uploaded log entries
async def analyze_logs(logs: List[LogEntry]):
    """Analyze uploaded log entries for anomalies"""
    try:
        if not logs:
            raise HTTPException(status_code=400, detail="No log data provided")
        
        df = pd.DataFrame([log.dict() for log in logs])
        df = preprocess_uploaded_data(df)
        
        analysis_results = auditor.predict_anomalies(df)
        compliance_violations = auditor.analyze_compliance(df)
        #generate recommendations
        recommendations = []
        if analysis_results['anomalies_detected'] > 0:
            recommendations.extend([
                "Review and investigate flagged anomalous activities",
                "Implement additional access controls for high-risk users",
                "Monitor failed login attempts more closely",
                "Update security policies based on detected patterns"
            ])
        
        report = AuditReport(
            total_events=analysis_results['total_events'],
            anomalies_detected=analysis_results['anomalies_detected'],
            risk_score=analysis_results['average_risk_score'],
            compliance_violations=compliance_violations,
            recommendations=recommendations
        )
        
        return {
            "audit_report": report.dict(),
            "detailed_analysis": analysis_results,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/upload-logs") #Upload and analyze CSV log file
async def upload_logs(file: UploadFile = File(...)):
    """Upload and analyze CSV log file"""
    try:
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are supported")
        
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        
        required_columns = ['timestamp', 'system_type', 'user_id', 'event_type', 'resource', 'status', 'ip_address']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {missing_columns}"
            )
        
        df = preprocess_uploaded_data(df) #preprocess data
        
        analysis_results = auditor.predict_anomalies(df) #predict anomalies
        compliance_violations = auditor.analyze_compliance(df) #analyze compliance
        
        return {
            "message": f"Successfully analyzed {len(df)} log entries from {file.filename}",
            "analysis": analysis_results,
            "compliance_violations": compliance_violations[:10],
            "total_violations": len(compliance_violations)
        }
        
    except pd.errors.EmptyDataError:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File processing failed: {str(e)}")

@app.get("/compliance-report") #Get compliance framework report
async def get_compliance_report():
    """Get compliance framework information"""
    return {
        "frameworks": ["COBIT 2019", "NIST CSF", "ISO 27001"],
        "controls": ComplianceFramework.CONTROLS,
        "event_mappings": ComplianceFramework.EVENT_MAPPINGS,
        "description": "Multi-framework compliance mapping for cybersecurity audit"
    }

@app.get("/health") #Health check endpoint
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_trained": auditor.is_trained,
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
from sqlalchemy.orm import Session
uvicorn.run(app, host="0.0.0.0", port=8001)
    