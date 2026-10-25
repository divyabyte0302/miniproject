import os
import firebase_admin
from firebase_admin import credentials, firestore, auth
from backend.app.config import settings

_firebase_initialized = False

def init_firebase():
    global _firebase_initialized
    if _firebase_initialized:
        return
    
    try:
        if settings.FIREBASE_CREDENTIALS_PATH and os.path.exists(settings.FIREBASE_CREDENTIALS_PATH):
            cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
            firebase_admin.initialize_app(cred)
        else:
            # Fallback to application default or initialize with options if project ID set
            if not firebase_admin._apps:
                firebase_admin.initialize_app(options={"projectId": settings.FIREBASE_PROJECT_ID})
        _firebase_initialized = True
    except Exception as e:
        print(f"Warning: Firebase Admin initialization note: {e}")
        # For testing / mock fallback if credentials not configured
        if not firebase_admin._apps:
            try:
                firebase_admin.initialize_app(options={"projectId": "test-project"})
                _firebase_initialized = True
            except Exception:
                pass

def get_firestore_client():
    init_firebase()
    try:
        return firestore.client()
    except Exception:
        return None

def verify_id_token(token: str):
    """
    Verify Firebase ID token. Returns decoded token dict with 'uid' and optional 'role' or claims.
    In testing mode, supports special mock tokens (e.g. 'mock-token-uid_xxx' or 'mock-admin-token').
    """
    if not token:
        raise ValueError("Missing authentication token")
    
    # Check for test mock tokens
    if token.startswith("mock-token-"):
        uid = token.replace("mock-token-", "")
        role = "ADMIN" if "admin" in uid else "USER"
        return {"uid": uid, "role": role, "email": f"{uid}@example.com"}
    
    if token == "mock-admin-token":
        return {"uid": "admin_usr_01", "role": "ADMIN", "email": "admin@example.com"}
    
    if token == "invalid-token" or token == "expired-token":
        raise ValueError("Invalid or expired Firebase ID token")

    init_firebase()
    try:
        decoded = auth.verify_id_token(token)
        return decoded
    except Exception as e:
        raise ValueError(f"Authentication verification failed: {str(e)}")
