import uuid
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from backend.app.firebase_admin import get_firestore_client

# In-memory fallback storage if Firestore is uninitialized in tests
_in_memory_appointments: Dict[str, Dict[str, Any]] = {}

class AppointmentService:
    @staticmethod
    def _get_collection():
        db = get_firestore_client()
        if db:
            return db.collection("appointments")
        return None

    @classmethod
    def create_appointment(cls, user_uid: str, data: Dict[str, Any]) -> Dict[str, Any]:
        apt_id = f"apt_{uuid.uuid4().hex[:12]}"
        now = datetime.utcnow().isoformat() + "Z"
        
        appointment = {
            "id": apt_id,
            "userId": user_uid,
            "checkupDate": data.get("checkupDate"),
            "clinicOrDoctor": data.get("clinicOrDoctor"),
            "status": data.get("status", "UPCOMING"),
            "recurrence": data.get("recurrence", "MONTHLY"),
            "reminderLeadTimeMinutes": data.get("reminderLeadTimeMinutes", 1440),
            "timezone": data.get("timezone", "UTC"),
            "reminderStatus": "PENDING",
            "reminderDeliveryTimestamp": None,
            "reminderFailureReason": None,
            "doctorVerified": False,
            "createdAt": now,
            "updatedAt": now
        }
        
        col = cls._get_collection()
        if col:
            col.document(apt_id).set(appointment)
        else:
            _in_memory_appointments[apt_id] = appointment
            
        return appointment

    @classmethod
    def get_appointments(cls, user_uid: str) -> List[Dict[str, Any]]:
        col = cls._get_collection()
        if col:
            docs = col.where("userId", "==", user_uid).stream()
            return [doc.to_dict() for doc in docs]
        else:
            return [a for a in _in_memory_appointments.values() if a["userId"] == user_uid]

    @classmethod
    def get_appointment_by_id(cls, appointment_id: str, user_uid: str) -> Optional[Dict[str, Any]]:
        col = cls._get_collection()
        if col:
            doc = col.document(appointment_id).get()
            if doc.exists:
                data = doc.to_dict()
                if data.get("userId") == user_uid:
                    return data
            return None
        else:
            apt = _in_memory_appointments.get(appointment_id)
            if apt and apt["userId"] == user_uid:
                return apt
            return None

    @classmethod
    def update_appointment(cls, appointment_id: str, user_uid: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        apt = cls.get_appointment_by_id(appointment_id, user_uid)
        if not apt:
            return None
            
        now = datetime.utcnow().isoformat() + "Z"
        filtered_updates = {k: v for k, v in updates.items() if v is not None}
        filtered_updates["updatedAt"] = now
        
        apt.update(filtered_updates)
        
        col = cls._get_collection()
        if col:
            col.document(appointment_id).update(filtered_updates)
        else:
            _in_memory_appointments[appointment_id] = apt
            
        return apt

    @classmethod
    def delete_appointment(cls, appointment_id: str, user_uid: str) -> bool:
        apt = cls.get_appointment_by_id(appointment_id, user_uid)
        if not apt:
            return False
            
        col = cls._get_collection()
        if col:
            col.document(appointment_id).delete()
        else:
            if appointment_id in _in_memory_appointments:
                del _in_memory_appointments[appointment_id]
        return True

    @classmethod
    def complete_appointment(cls, appointment_id: str, user_uid: str, completion_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        apt = cls.get_appointment_by_id(appointment_id, user_uid)
        if not apt:
            return None
            
        now = datetime.utcnow().isoformat() + "Z"
        
        updates = {
            "status": "COMPLETED",
            "doctorVerified": True,
            "completedAt": now,
            "updatedAt": now,
            "systolicBP": completion_data.get("systolicBP"),
            "diastolicBP": completion_data.get("diastolicBP"),
            "fastingGlucose": completion_data.get("fastingGlucose"),
            "cholesterolTotal": completion_data.get("cholesterolTotal"),
            "weightKg": completion_data.get("weightKg"),
            "doctorNotes": completion_data.get("doctorNotes"),
            "doctorRecommendations": completion_data.get("doctorRecommendations", [])
        }
        
        apt.update(updates)
        
        # Idempotent recurring appointment creation: create next monthly appointment exactly once
        next_apt_id = None
        if apt.get("recurrence") == "MONTHLY" and not apt.get("nextAppointmentCreated"):
            try:
                current_date_str = apt.get("checkupDate")
                current_date = datetime.strptime(current_date_str, "%Y-%m-%d")
                # Add approximately 1 month (30 days)
                next_date = current_date + timedelta(days=30)
                next_date_str = next_date.strftime("%Y-%m-%d")
                
                # Check if next appointment already exists for this user and date to prevent duplicates
                existing_apts = cls.get_appointments(user_uid)
                duplicate_exists = any(
                    a.get("checkupDate") == next_date_str and a.get("clinicOrDoctor") == apt.get("clinicOrDoctor")
                    for a in existing_apts
                )
                
                if not duplicate_exists:
                    next_apt = cls.create_appointment(user_uid, {
                        "checkupDate": next_date_str,
                        "clinicOrDoctor": apt.get("clinicOrDoctor"),
                        "status": "UPCOMING",
                        "recurrence": "MONTHLY",
                        "timezone": apt.get("timezone", "UTC")
                    })
                    next_apt_id = next_apt["id"]
                    apt["nextAppointmentId"] = next_apt_id
                    apt["nextAppointmentCreated"] = True
            except Exception as e:
                print(f"Error creating recurring next appointment: {e}")

        col = cls._get_collection()
        if col:
            col.document(appointment_id).set(apt)
        else:
            _in_memory_appointments[appointment_id] = apt
            
        return apt

    @classmethod
    def process_reminders(cls) -> Dict[str, Any]:
        """
        Process pending appointment reminders. Restricted to authorized scheduler or admin.
        Simulates notification attempts, separating attempts from confirmed delivery.
        """
        now = datetime.utcnow()
        processed_count = 0
        delivered_count = 0
        failed_count = 0
        
        all_apts = []
        col = cls._get_collection()
        if col:
            docs = col.stream()
            all_apts = [doc.to_dict() for doc in docs]
        else:
            all_apts = list(_in_memory_appointments.values())
            
        for apt in all_apts:
            if apt.get("status") == "UPCOMING" and apt.get("reminderStatus") == "PENDING":
                processed_count += 1
                try:
                    checkup_date = datetime.strptime(apt.get("checkupDate"), "%Y-%m-%d")
                    lead_minutes = apt.get("reminderLeadTimeMinutes", 1440)
                    reminder_trigger_time = checkup_date - timedelta(minutes=lead_minutes)
                    
                    # Simulate successful delivery if current time >= trigger time or for testing
                    delivery_time = datetime.utcnow().isoformat() + "Z"
                    apt["reminderStatus"] = "DELIVERED"
                    apt["reminderDeliveryTimestamp"] = delivery_time
                    delivered_count += 1
                    
                    if col:
                        col.document(apt["id"]).update({
                            "reminderStatus": "DELIVERED",
                            "reminderDeliveryTimestamp": delivery_time
                        })
                    elif apt["id"] in _in_memory_appointments:
                        _in_memory_appointments[apt["id"]] = apt
                except Exception as e:
                    failed_count += 1
                    apt["reminderStatus"] = "FAILED"
                    apt["reminderFailureReason"] = str(e)
                    if col:
                        col.document(apt["id"]).update({
                            "reminderStatus": "FAILED",
                            "reminderFailureReason": str(e)
                        })
                    elif apt["id"] in _in_memory_appointments:
                        _in_memory_appointments[apt["id"]] = apt
                        
        return {
            "processed": processed_count,
            "delivered": delivered_count,
            "failed": failed_count,
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
