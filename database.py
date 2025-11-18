# database.py
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Boolean, ForeignKey, Text, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
from sqlalchemy import text


# MySQL Database Connection
# Format: mysql+pymysql://username:password@host:port/database_name
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://audit_user:audit_pass@localhost:3306/audit_sys_db"

# Create engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using
    echo=False  # Set to True to see SQL queries in terminal
)

# Create session maker
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


# ==================== DATABASE MODELS ====================

class User(Base):
    """User accounts table"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=True)
    role = Column(String(20), nullable=False)  # Administrator, InternalAuditor, ExternalAuditor
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    
    # Relationships
    audit_results = relationship("AuditResult", back_populates="user", cascade="all, delete-orphan")
    uploaded_files = relationship("UploadedFile", back_populates="user", cascade="all, delete-orphan")
    generated_reports = relationship("AuditReport", back_populates="user", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<User(username='{self.username}', role='{self.role}')>"


class AuditResult(Base):
    """Stores audit analysis results"""
    __tablename__ = "audit_results"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(255), nullable=False)
    total_events = Column(Integer, nullable=False)
    anomalies_detected = Column(Integer, nullable=False)
    average_risk_score = Column(Float, nullable=False)
    max_risk_score = Column(Float, nullable=True)
    analysis_timestamp = Column(DateTime, default=datetime.utcnow)
    analysis_data = Column(Text, nullable=True)  # Store full JSON results
    
    # Relationships
    user = relationship("User", back_populates="audit_results")
    violations = relationship("ComplianceViolation", back_populates="audit_result", cascade="all, delete-orphan")
    reports = relationship("AuditReport", back_populates="audit_result", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<AuditResult(id={self.id}, filename='{self.filename}', anomalies={self.anomalies_detected})>"


class ComplianceViolation(Base):
    """Stores detected compliance violations"""
    __tablename__ = "compliance_violations"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    audit_result_id = Column(Integer, ForeignKey("audit_results.id", ondelete="CASCADE"), nullable=False)
    control_id = Column(String(50), nullable=False)
    control_name = Column(String(255), nullable=False)
    event_type = Column(String(100), nullable=False)
    user_id_from_log = Column(String(50), nullable=False)  # User ID from the log file
    risk_score = Column(Float, nullable=False)
    risk_flag = Column(String(20), nullable=True)
    timestamp = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    
    # Relationships
    audit_result = relationship("AuditResult", back_populates="violations")
    
    def __repr__(self):
        return f"<ComplianceViolation(control_id='{self.control_id}', risk={self.risk_flag})>"


class UploadedFile(Base):
    """Tracks uploaded log files"""
    __tablename__ = "uploaded_files"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)  # in bytes
    upload_timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String(20), default="uploaded")  # uploaded, analyzed, failed
    
    # Relationships
    user = relationship("User", back_populates="uploaded_files")
    
    def __repr__(self):
        return f"<UploadedFile(filename='{self.filename}', status='{self.status}')>"
    
class AuditReport(Base):
    """Stores generated audit reports/documents"""
    __tablename__ = "audit_reports"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    audit_result_id = Column(Integer, ForeignKey("audit_results.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    report_type = Column(String(50), nullable=False)  # PDF, CSV, JSON
    report_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=True)  # Path where file is stored
    file_size = Column(Integer, nullable=True)  # File size in bytes
    generated_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    audit_result = relationship("AuditResult", back_populates="reports")
    user = relationship("User", back_populates="generated_reports")
    
    def __repr__(self):
        return f"<AuditReport(id={self.id}, type='{self.report_type}', name='{self.report_name}')>"


# ==================== DATABASE FUNCTIONS ====================

def init_db():
    """Initialize database - create all tables"""
    try:
        Base.metadata.create_all(bind=engine)
        print("✓ Database tables created successfully!")
        print("✓ Tables: users, audit_results, compliance_violations, uploaded_files")
        return True
    except Exception as e:
        print(f"✗ Error creating database tables: {e}")
        return False


def get_db():
    """Dependency to get database session for each request"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_connection():
    """Test database connection"""
    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db.close()
        print("✓ Database connection successful!")
        return True
    except Exception as e:
        print(f"✗ Database connection failed: {e}")
        return False


# ==================== INITIAL DATA SETUP ====================

def create_default_admin(db_session):
    """Create default administrator account"""
    from passlib.context import CryptContext
    
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    # Check if admin already exists
    existing_admin = db_session.query(User).filter(User.username == "admin").first()
    
    if not existing_admin:
        admin_user = User(
            username="admin",
            email="admin@auditsystem.com",
            hashed_password=pwd_context.hash("admin123"),  # Default password
            full_name="System Administrator",
            role="Administrator",
            is_active=True,
            created_at=datetime.utcnow()
        )
        db_session.add(admin_user)
        db_session.commit()
        print("✓ Default admin account created!")
        print("  Username: admin")
        print("  Password: admin123")
        print("  ⚠️  CHANGE THIS PASSWORD IN PRODUCTION!")
    else:
        print("✓ Admin account already exists")


if __name__ == "__main__":
    """Run this file directly to initialize database"""
    print("=" * 50)
    print("DATABASE INITIALIZATION")
    print("=" * 50)
    
    # Test connection
    if test_connection():
        # Create tables
        if init_db():
            # Create default admin
            db = SessionLocal()
            create_default_admin(db)
            db.close()
            print("=" * 50)
            print("DATABASE SETUP COMPLETE!")
            print("=" * 50)
    else:
        print("=" * 50)
        print("DATABASE SETUP FAILED!")
        print("Please check your MySQL connection settings.")
        print("=" * 50)