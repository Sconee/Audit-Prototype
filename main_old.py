# Cybersecurity Auditing API Prototype
# File: main.py

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
import io
import json
from datetime import datetime, timedelta
import random
import uuid

app = FastAPI(title="Audit Prototype", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data Models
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

class AuditReport(BaseModel):
    total_events: int
    anomalies_detected: int
    risk_score: float
    compliance_violations: List[Dict[str, Any]]
    recommendations: List[str]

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
        'failed_login': ['APO13', 'DSS05'],
        'unauthorized_access': ['APO13', 'DSS05', 'DSS06'],
        'privilege_escalation': ['APO13', 'DSS05'],
        'data_access': ['DSS06', 'MEA02'],
        'system_change': ['DSS06', 'MEA02', 'MEA03']
    }

class SyntheticDataGenerator:
    """Generate realistic cybersecurity log data for testing"""
    
    @staticmethod
    def generate_log_data(num_records: int = 1000) -> pd.DataFrame:
        """Generate synthetic log data"""
        
        # Base data templates
        users = [f"user_{i:04d}" for i in range(1, 101)]
        event_types = ['login', 'logout', 'file_access', 'failed_login', 
                      'privilege_escalation', 'file_access', 'system_change', 
                      'config_change', 'malware_detected']
        resources = ['/home/user', '/admin/panel', '/database', '/config', 
                    '/logs', '/backup', '/system']
        systems = ['Windows', 'Linux', 'MacOS', 'Database', 'Web_Server']
        statuses = ['success', 'failed', 'blocked', 'warning']
        
        # Generate IP addresses (some suspicious)
        normal_ips = [f"192.168.1.{i}" for i in range(2, 255)]
        suspicious_ips = ['10.0.0.1', '172.16.0.1', '203.45.67.89', '156.78.90.12']
        
        data = []
        base_time = datetime.now() - timedelta(days=30)
        
        for i in range(num_records):
            # Create some anomalous patterns
            is_anomaly = random.random() < 0.15  # 15% anomalies
            
            timestamp = base_time + timedelta(
                seconds=random.randint(0, 30*24*3600)
            )
            
            user = random.choice(users)
            event_type = random.choice(event_types)
            
            # Make anomalies more suspicious
            if is_anomaly:
                if random.random() < 0.4:
                    event_type = random.choice(['failed_login', 'unauthorized_access', 'privilege_escalation'])
                ip_address = random.choice(suspicious_ips)
                status = random.choice(['failed', 'blocked'])
            else:
                ip_address = random.choice(normal_ips)
                status = random.choice(statuses)
            
            resource = random.choice(resources)
            system_type = random.choice(systems)
            
            data.append({
                'timestamp': timestamp.isoformat(),
                'user_id': user,
                'event_type': event_type,
                'resource': resource,
                'ip_address': ip_address,
                'status': status,
                'system_type': system_type,
                'is_anomaly': 1 if is_anomaly else 0  # Ground truth for training
            })
        
        return pd.DataFrame(data)

class CybersecurityAuditor:
    """Main auditing engine with ML capabilities"""
    
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.is_trained = False
        self.compliance = ComplianceFramework()
        
    def prepare_features(self, df: pd.DataFrame, is_training: bool = False) -> np.ndarray:
        """Prepare features for ML model"""
        df = df.copy()
        
        # Extract time-based features
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df['hour'] = df['timestamp'].dt.hour
        df['day_of_week'] = df['timestamp'].dt.dayofweek
        df['is_weekend'] = (df['day_of_week'] >= 5).astype(int)
        df['is_night'] = ((df['hour'] < 6) | (df['hour'] > 22)).astype(int)
        
        # Categorical features
        categorical_features = ['user_id', 'event_type', 'resource', 'status', 'system_type']
        
        feature_data = []
        
        for feature in categorical_features:
            if is_training:
                le = LabelEncoder()
                encoded = le.fit_transform(df[feature].astype(str))
                self.label_encoders[feature] = le
            else:
                le = self.label_encoders.get(feature)
                if le:
                    # Handle unseen categories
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
        features = self.prepare_features(df, is_training=True)
        labels = df['is_anomaly'].values
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            features, labels, test_size=0.2, random_state=42
        )
        
        # Train model
        self.model.fit(X_train, y_train)
        self.is_trained = True
        
        # Calculate accuracy
        train_accuracy = self.model.score(X_train, y_train)
        test_accuracy = self.model.score(X_test, y_test)
        
        return {
            'train_accuracy': train_accuracy,
            'test_accuracy': test_accuracy,
            'feature_importance': self.model.feature_importances_.tolist()
        }
    
    def predict_anomalies(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Predict anomalies in log data"""
        if not self.is_trained:
            raise ValueError("Model must be trained first")
        
        features = self.prepare_features(df, is_training=False)
        predictions = self.model.predict(features)
        probabilities = self.model.predict_proba(features)
        
        # Calculate risk scores
        risk_scores = probabilities[:, 1] if probabilities.shape[1] > 1 else probabilities[:, 0]
        
        df['anomaly_prediction'] = predictions
        df['risk_score'] = risk_scores
        
        return {
            'total_events': len(df),
            'anomalies_detected': int(predictions.sum()),
            'average_risk_score': float(risk_scores.mean()),
            'max_risk_score': float(risk_scores.max()),
            'anomaly_details': df[df['anomaly_prediction'] == 1].to_dict('records')
        }
    
    def analyze_compliance(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Map anomalies to compliance framework violations"""
        violations = []
        
        if 'anomaly_prediction' not in df.columns:
            return violations
        
        anomalous_events = df[df['anomaly_prediction'] == 1]
        
        for _, event in anomalous_events.iterrows():
            
            # Use framework_mapping from uploaded data if available
            if 'framework_mapping' in event and pd.notna(event['framework_mapping']):
                framework = event['framework_mapping']
                # Extract control ID (format: "NIST:DE.CM-7" or "COBIT:BAI06")
                if ':' in str(framework):
                    control_id = framework.split(':')[1]
                else:
                    control_id = framework
                
                violations.append({
                    'control_id': control_id,
                    'control_name': self.compliance.CONTROLS.get(control_id, 'Unknown Control'),
                    'event_type': event['event_type'],
                    'timestamp': event['timestamp'],
                    'user_id': event['user_id'],
                    'risk_score': event.get('risk_score', 0),
                    'risk_flag': event.get('risk_flag', 'Unknown'),
                    'description': f"Potential {event.get('risk_flag', 'risk')} violation in {event['event_type']} event"
            })
            else:
                # Fallback to event type mapping if no framework_mapping
                event_type = event['event_type']
                related_controls = self.compliance.EVENT_MAPPINGS.get(event_type, [])
                
                for control in related_controls:
                    violations.append({
                        'control_id': control,
                        'control_name': self.compliance.CONTROLS.get(control, 'Unknown'),
                        'event_type': event_type,
                        'timestamp': event['timestamp'],
                        'user_id': event['user_id'],
                        'risk_score': event.get('risk_score', 0),
                        'description': f"Potential violation in {event_type} event"
                    })   
        
        return violations
    @staticmethod
    def preprocess_uploaded_data(df: pd.DataFrame) -> pd.DataFrame:
        """Preprocess uploaded data to match model expectations"""
        df = df.copy()
        
        # Convert timestamp format from DD/MM/YYYY HH:MM to ISO format
        try:
            df['timestamp'] = pd.to_datetime(df['timestamp'], format='%d/%m/%Y %H:%M').dt.strftime('%Y-%m-%dT%H:%M:%S')
        except:
            # If already in ISO format or different format, try automatic parsing
            df['timestamp'] = pd.to_datetime(df['timestamp']).dt.strftime('%Y-%m-%dT%H:%M:%S')
        
        # Convert status to lowercase to match training data
        df['status'] = df['status'].str.lower()
        
        # Map your event types to the ones the model was trained on
        event_mapping = {
            'login_success': 'login',
            'login_failed': 'failed_login',
            'file_access': 'file_access',
            'file_delete': 'file_access',  # Treat as file_access
            'db_query': 'file_access',     # Treat as file_access
            'db_update': 'file_access',    # Treat as file_access
            'network_request': 'login',    # Treat as normal activity
            'config_change': 'system_change',
            'privilege_escalation': 'privilege_escalation',
            'malware_detected': 'unauthorized_access'  # Treat as unauthorized
        }
        
        df['event_type'] = df['event_type'].map(event_mapping).fillna(df['event_type'])
        
        # Map Warning status to failed for consistency
        df.loc[df['status'] == 'warning', 'status'] = 'blocked'
        
        return df

# Global auditor instance
auditor = CybersecurityAuditor()

# Initialize with synthetic training data on startup
@app.on_event("startup")
async def startup_event():
    """Initialize the ML model with synthetic data"""
    print("Initializing cybersecurity auditor...")
    
    # Generate training data
    training_data = SyntheticDataGenerator.generate_log_data(2000)
    
    # Train model
    training_results = auditor.train_model(training_data)
    print(f"Model trained with accuracy: {training_results['test_accuracy']:.3f}")

# API Endpoints
@app.get("/")
async def root():
    return {
        "message": "Cybersecurity Audit API", 
        "version": "1.0.0",
        "endpoints": [
            "/generate-sample-data",
            "/upload-logs", 
            "/analyze-logs",
            "/compliance-report",
            "/health"
        ]
    }

@app.get("/generate-sample-data")
async def generate_sample_data(num_records: int = 500):
    """Generate sample log data for testing"""
    try:
        sample_data = SyntheticDataGenerator.generate_log_data(num_records)
        # Remove ground truth labels for API response
        sample_data = sample_data.drop('is_anomaly', axis=1)
        
        return {
            "message": f"Generated {len(sample_data)} sample log entries",
            "data": sample_data.to_dict('records')[:10],  # Return first 10 for preview
            "total_records": len(sample_data)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-logs")
async def analyze_logs(logs: List[LogEntry]):
    """Analyze uploaded log entries for anomalies"""
    try:
        if not logs:
            raise HTTPException(status_code=400, detail="No log data provided")
        
        # Convert to DataFrame
        df = pd.DataFrame([log.dict() for log in logs])
        
        # Predict anomalies
        analysis_results = auditor.predict_anomalies(df)
        
        # Analyze compliance
        compliance_violations = auditor.analyze_compliance(df)
        
        # Generate recommendations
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

@app.post("/upload-logs")
async def upload_logs(file: UploadFile = File(...)):
    """Upload and analyze CSV log file"""
    try:
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are supported")
        
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        df = CybersecurityAuditor.preprocess_uploaded_data(df)

        # Validate required columns
        required_columns = ['timestamp', 'system_type', 'user_id', 'event_type', 'resource',  'status', 'ip_address']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {missing_columns}"
            )
        
        # Analyze the uploaded data
        analysis_results = auditor.predict_anomalies(df)
        compliance_violations = auditor.analyze_compliance(df)
        
        return {
            "message": f"Successfully analyzed {len(df)} log entries from {file.filename}",
            "analysis": analysis_results,
            "compliance_violations": compliance_violations[:10],  # Limit response size
            "total_violations": len(compliance_violations)
        }
        
    except pd.errors.EmptyDataError:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File processing failed: {str(e)}")

@app.get("/compliance-report")
async def get_compliance_report():
    """Get COBIT compliance framework information"""
    return {
        "framework": "COBIT 2019",
        "controls": ComplianceFramework.CONTROLS,
        "event_mappings": ComplianceFramework.EVENT_MAPPINGS,
        "description": "Control Objectives for Information and Related Technologies"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_trained": auditor.is_trained,
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)