from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Dict, Any
from backend.app.auth import get_current_user, require_admin
from backend.app.schemas import AppointmentCreate, AppointmentUpdate, AppointmentComplete, AppointmentResponse
from backend.app.services.appointment_service import AppointmentService

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])

@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def create_appointment(
    payload: AppointmentCreate,
    current_user: dict = Depends(get_current_user)
):
    # Enforce owner scoping: use authenticated user's UID
    user_uid = current_user["uid"]
    appointment_data = payload.dict()
    appointment_data["userId"] = user_uid
    
    created = AppointmentService.create_appointment(user_uid, appointment_data)
    return created

@router.get("", response_model=List[AppointmentResponse])
def get_appointments(
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    return AppointmentService.get_appointments(user_uid)

@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    apt = AppointmentService.get_appointment_by_id(appointment_id, user_uid)
    if not apt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found or unauthorized access"
        )
    return apt

@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: str,
    payload: AppointmentUpdate,
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    updates = payload.dict(exclude_unset=True)
    updated = AppointmentService.update_appointment(appointment_id, user_uid, updates)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found or unauthorized access"
        )
    return updated

@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(
    appointment_id: str,
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    success = AppointmentService.delete_appointment(appointment_id, user_uid)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found or unauthorized access"
        )
    return None

@router.post("/{appointment_id}/complete", response_model=AppointmentResponse)
def complete_appointment(
    appointment_id: str,
    payload: AppointmentComplete,
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    completed = AppointmentService.complete_appointment(appointment_id, user_uid, payload.dict())
    if not completed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found or unauthorized access"
        )
    return completed

@router.post("/process-reminders")
def process_reminders(
    admin_user: dict = Depends(require_admin)
):
    """
    Authorized scheduler or administrator endpoint to process and deliver pending appointment reminders.
    Ordinary users cannot access this endpoint.
    """
    result = AppointmentService.process_reminders()
    return result
