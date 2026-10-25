from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any

class AppointmentCreate(BaseModel):
    userId: Optional[str] = None
    checkupDate: str = Field(..., description="Date in YYYY-MM-DD format")
    clinicOrDoctor: str
    status: str = Field("UPCOMING", description="UPCOMING, COMPLETED, CANCELLED, MISSED")
    recurrence: str = Field("MONTHLY", description="MONTHLY, WEEKLY, NONE")
    reminderLeadTimeMinutes: int = Field(1440, description="Reminder lead time in minutes (default 24h)")
    timezone: str = Field("UTC", description="Timezone identifier")

class AppointmentUpdate(BaseModel):
    checkupDate: Optional[str] = None
    clinicOrDoctor: Optional[str] = None
    status: Optional[str] = None
    recurrence: Optional[str] = None
    reminderLeadTimeMinutes: Optional[int] = None
    timezone: Optional[str] = None
    systolicBP: Optional[float] = None
    diastolicBP: Optional[float] = None
    fastingGlucose: Optional[float] = None
    cholesterolTotal: Optional[float] = None
    weightKg: Optional[float] = None
    doctorNotes: Optional[str] = None
    doctorRecommendations: Optional[List[str]] = None

class AppointmentComplete(BaseModel):
    systolicBP: float
    diastolicBP: float
    fastingGlucose: float
    cholesterolTotal: float
    weightKg: float
    doctorNotes: str
    doctorRecommendations: List[str] = []

class AppointmentResponse(BaseModel):
    id: str
    userId: str
    checkupDate: str
    clinicOrDoctor: str
    status: str
    recurrence: str = "MONTHLY"
    reminderLeadTimeMinutes: int = 1440
    timezone: str = "UTC"
    systolicBP: Optional[float] = None
    diastolicBP: Optional[float] = None
    fastingGlucose: Optional[float] = None
    cholesterolTotal: Optional[float] = None
    weightKg: Optional[float] = None
    doctorNotes: Optional[str] = None
    doctorRecommendations: Optional[List[str]] = None
    doctorVerified: bool = False
    completedAt: Optional[str] = None
    nextAppointmentId: Optional[str] = None
    reminderStatus: Optional[str] = "PENDING"
    reminderDeliveryTimestamp: Optional[str] = None
    reminderFailureReason: Optional[str] = None

class AnalyticsTrendRequest(BaseModel):
    horizon: str = Field("monthly", description="daily, weekly, monthly")
    metric: str = Field("heart_rate", description="heart_rate, blood_pressure, spo2, sleep, steps, temperature")

class AnalyticsSummaryResponse(BaseModel):
    userId: str
    horizon: str
    metricsSummary: Dict[str, Any]
    totalMeasurements: int
    dataCompletenessPercentage: float
    generatedAt: str
