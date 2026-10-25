import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.services.appointment_service import AppointmentService
from backend.app.services.analytics_service import AnalyticsService

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_missing_auth_token():
    # Attempting protected endpoint without Bearer token
    response = client.get("/api/appointments")
    assert response.status_code == 401

def test_invalid_auth_token():
    response = client.get(
        "/api/appointments",
        headers={"Authorization": "Bearer invalid-token"}
    )
    assert response.status_code == 401

def test_appointment_crud_and_recurrence():
    token = "mock-token-usr_test_123"
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create appointment
    payload = {
        "checkupDate": "2026-11-15",
        "clinicOrDoctor": "Dr. Smith Clinic",
        "status": "UPCOMING",
        "recurrence": "MONTHLY"
    }
    res = client.post("/api/appointments", json=payload, headers=headers)
    assert res.status_code == 201
    created = res.json()
    apt_id = created["id"]
    assert created["userId"] == "usr_test_123"
    assert created["status"] == "UPCOMING"
    
    # 2. Get appointments
    res_list = client.get("/api/appointments", headers=headers)
    assert res_list.status_code == 200
    apts = res_list.json()
    assert any(a["id"] == apt_id for a in apts)
    
    # 3. Get single appointment
    res_single = client.get(f"/api/appointments/{apt_id}", headers=headers)
    assert res_single.status_code == 200
    assert res_single.json()["id"] == apt_id
    
    # 4. Complete appointment and test recurring next appointment generation
    complete_payload = {
        "systolicBP": 120,
        "diastolicBP": 80,
        "fastingGlucose": 90,
        "cholesterolTotal": 180,
        "weightKg": 60.0,
        "doctorNotes": "Good health condition.",
        "doctorRecommendations": ["Exercise regularly"]
    }
    res_complete = client.post(f"/api/appointments/{apt_id}/complete", json=complete_payload, headers=headers)
    assert res_complete.status_code == 200
    completed_apt = res_complete.json()
    assert completed_apt["status"] == "COMPLETED"
    assert completed_apt["doctorVerified"] == True
    assert completed_apt.get("nextAppointmentId") is not None
    
    # 5. Delete appointment
    res_del = client.delete(f"/api/appointments/{apt_id}", headers=headers)
    assert res_del.status_code == 204

def test_cross_user_access_restriction():
    token_user_a = "mock-token-user_a"
    token_user_b = "mock-token-user_b"
    
    headers_a = {"Authorization": f"Bearer {token_user_a}"}
    headers_b = {"Authorization": f"Bearer {token_user_b}"}
    
    # User A creates an appointment
    payload = {
        "checkupDate": "2026-12-01",
        "clinicOrDoctor": "Dr. A Clinic"
    }
    res = client.post("/api/appointments", json=payload, headers=headers_a)
    assert res.status_code == 201
    apt_id = res.json()["id"]
    
    # User B attempts to access User A's appointment -> should get 404 (unauthorized/not found)
    res_unauth = client.get(f"/api/appointments/{apt_id}", headers=headers_b)
    assert res_unauth.status_code == 404

def test_reminder_authorization_and_processing():
    user_token = "mock-token-ordinary_user"
    admin_token = "mock-admin-token"
    
    # Ordinary user tries to trigger global reminder processing -> 403 Forbidden
    res_user = client.post("/api/appointments/process-reminders", headers={"Authorization": f"Bearer {user_token}"})
    assert res_user.status_code == 403
    
    # Admin / scheduler triggers reminder processing -> 200 OK
    res_admin = client.post("/api/appointments/process-reminders", headers={"Authorization": f"Bearer {admin_token}"})
    assert res_admin.status_code == 200
    data = res_admin.json()
    assert "processed" in data
    assert "delivered" in data

def test_analytics_endpoints():
    token = "mock-token-analytics_user"
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Trends
    res_trends = client.get("/api/analytics/trends?horizon=monthly&metric=heart_rate", headers=headers)
    assert res_trends.status_code == 200
    data = res_trends.json()
    assert data["metric"] == "heart_rate"
    assert "statistics" in data
    
    # 2. Summary
    res_summary = client.get("/api/analytics/summary?horizon=monthly", headers=headers)
    assert res_summary.status_code == 200
    summary_data = res_summary.json()
    assert "metricsSummary" in summary_data
    
    # 3. CSV Export
    res_csv = client.get("/api/analytics/export", headers=headers)
    assert res_csv.status_code == 200
    assert "id,userId,metric" in res_csv.text

def test_empty_dataset_handling():
    user_uid = "empty_user_999"
    trends = AnalyticsService.get_trends(user_uid, "monthly", "nonexistent_metric")
    assert trends["statistics"]["count"] == 0
    assert trends["data"] == []
