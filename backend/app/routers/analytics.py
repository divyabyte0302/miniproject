from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import PlainTextResponse
from typing import Dict, Any
from backend.app.auth import get_current_user
from backend.app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/trends")
def get_analytics_trends(
    horizon: str = Query("monthly", description="daily, weekly, monthly"),
    metric: str = Query("heart_rate", description="Biomarker metric name"),
    current_user: dict = Depends(get_current_user)
) -> Dict[str, Any]:
    user_uid = current_user["uid"]
    return AnalyticsService.get_trends(user_uid, horizon, metric)

@router.get("/summary")
def get_analytics_summary(
    horizon: str = Query("monthly", description="daily, weekly, monthly"),
    current_user: dict = Depends(get_current_user)
) -> Dict[str, Any]:
    user_uid = current_user["uid"]
    return AnalyticsService.get_summary(user_uid, horizon)

@router.get("/export", response_class=PlainTextResponse)
def export_csv(
    current_user: dict = Depends(get_current_user)
):
    user_uid = current_user["uid"]
    csv_data = AnalyticsService.generate_csv_export(user_uid)
    return PlainTextResponse(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=lifesphere_export_{user_uid}.csv"}
    )
