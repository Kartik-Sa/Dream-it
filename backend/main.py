from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
from routers.auth import router as auth_router
from database import engine
from models import Base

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
    # 1. Load the EXCEL dataset (ensure the file is in the same directory)
    # Changed from read_csv to read_excel
    df = pd.read_excel("comprehensive_job_market.xlsx")

    # Clean up column names to prevent hidden space errors
    df.columns = df.columns.str.strip()

    # Ensure Occupation_Sector is a string so we can search it safely
    df['Occupation_Sector'] = df['Occupation_Sector'].astype(str).str.strip()

    # 2. Calculate COMPETITION (Seekers / Unemployed)
    # Filter for rows where Occupation_Sector contains "No Occupa"
    competition_df = df[df['Occupation_Sector'].str.contains("No Occupa", case=False, na=False)]
    competition = competition_df.groupby('Industry_Name').size().reset_index(name='competition')

    # 3. Calculate DEMAND (Available Jobs / Employed Workforce)
    # Filter for rows where Occupation_Sector DOES NOT contain "No Occupa"
    demand_df = df[~df['Occupation_Sector'].str.contains("No Occupa", case=False, na=False)]
    demand = demand_df.groupby('Industry_Name').size().reset_index(name='demand')

    # 4. Merge the data together by Industry
    merged = pd.merge(demand, competition, on='Industry_Name', how='outer').fillna(0)

    # 5. Calculate Opportunity Score
    # We add 1 to competition to avoid Division By Zero errors
    merged['score'] = merged['demand'] / (merged['competition'] + 1)

    # 6. Clean up for the Frontend
    merged.rename(columns={'Industry_Name': 'industry'}, inplace=True)

    # Drop any rows where the industry is missing or marked "Unknown"
    merged = merged[~merged['industry'].astype(str).str.contains("Unknown", case=False, na=False)]

    # Convert to JSON records for the API response
    return json.loads(merged.to_json(orient="records"))


