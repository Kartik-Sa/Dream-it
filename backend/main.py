from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json

from sqlalchemy.orm import Session

from routers.auth import router as auth_router
from database import engine, get_db
from models import Base, Job, JobTag, Tag
from sqlalchemy import String, Boolean, DateTime, Numeric, ForeignKey, or_, case, select, func

Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
@app.get("/api/job-opportunities")
def get_job_opportunities():

    df = pd.read_excel("comprehensive_job_market.xlsx")

    df.columns = df.columns.str.strip()

    df['Occupation_Sector'] = df['Occupation_Sector'].astype(str).str.strip()

    competition_df = df[df['Occupation_Sector'].str.contains("No Occupa", case=False, na=False)]
    competition = competition_df.groupby('Industry_Name').size().reset_index(name='competition')

    demand_df = df[~df['Occupation_Sector'].str.contains("No Occupa", case=False, na=False)]
    demand = demand_df.groupby('Industry_Name').size().reset_index(name='demand')

    merged = pd.merge(demand, competition, on='Industry_Name', how='outer').fillna(0)

    merged['score'] = merged['demand'] / (merged['competition'] + 1)

    merged.rename(columns={'Industry_Name': 'industry'}, inplace=True)

    merged = merged[~merged['industry'].astype(str).str.contains("Unknown", case=False, na=False)]

    return json.loads(merged.to_json(orient="records"))


@app.get("/api/jobs")
def get_jobs(
        search: str = "",
        filter: str = "Salary",
        page: int = 1,
        limit: int = 9,
        db: Session = Depends(get_db)
):
    stmt = select(Job)

    # 1. Handle Search
    if search:
        stmt = stmt.outerjoin(JobTag, Job.id == JobTag.job_id) \
            .outerjoin(Tag, JobTag.tag_id == Tag.id)
        stmt = stmt.where(
            or_(
                Job.title.ilike(f"%{search}%"),
                Job.category.ilike(f"%{search}%"),
                Tag.tag_name.ilike(f"%{search}%")
            )
        ).distinct()

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_items = db.execute(count_stmt).scalar()

    if filter == "Salary":
        stmt = stmt.order_by(Job.salary.desc())
    elif filter == "Demand":
        stmt = stmt.order_by(Job.demand_score.desc())
    elif filter == "Growth":
        stmt = stmt.order_by(Job.growth_rate.desc())
    elif filter == "Easy Entry":
        entry_sort_logic = case(
            (Job.entry_barrier == 'Low', 1),
            (Job.entry_barrier == 'Medium', 2),
            (Job.entry_barrier == 'High', 3),
            else_=4
        )
        stmt = stmt.order_by(entry_sort_logic.asc())

    offset = (page - 1) * limit
    stmt = stmt.offset(offset).limit(limit)

    jobs = db.execute(stmt).scalars().all()

    total_pages = (total_items + limit - 1) // limit

    return {
        "items": jobs,
        "total_items": total_items,
        "total_pages": total_pages,
        "current_page": page
    }


