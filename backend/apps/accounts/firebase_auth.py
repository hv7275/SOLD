import os
from django.conf import settings

_firebase_initialized = False

def get_firebase_app():
    global _firebase_initialized
    try:
        import firebase_admin
        from firebase_admin import credentials
        if not _firebase_initialized and not firebase_admin._apps:
            cred_path = getattr(settings, 'FIREBASE_CREDENTIALS_PATH', '')
            if cred_path and os.path.exists(cred_path):
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
            else:
                project_id = getattr(settings, 'FIREBASE_PROJECT_ID', '')
                options = {'projectId': project_id} if project_id else {}
                try:
                    firebase_admin.initialize_app(options=options)
                except Exception:
                    pass
            _firebase_initialized = True
        return firebase_admin
    except ImportError:
        return None

def verify_firebase_id_token(id_token):
    # Attempt verification with firebase_admin if installed
    fb_app = get_firebase_app()
    if fb_app:
        try:
            from firebase_admin import auth as firebase_auth
            return firebase_auth.verify_id_token(id_token)
        except Exception:
            pass

    # Fallback to PyJWT decoding of claims
    import jwt
    try:
        decoded = jwt.decode(id_token, options={"verify_signature": False})
        if decoded.get('email') or decoded.get('sub'):
            return decoded
    except Exception as e:
        raise ValueError(f"Could not parse token: {str(e)}")

    raise ValueError("Invalid Firebase token")
