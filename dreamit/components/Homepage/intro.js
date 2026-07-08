"use client";
import style from "./intro.module.css"
function Content() {
  return (
    <main className={style.introContent}>
      <h1 className={style.heading}>Your Dream Job</h1>
      <h1 className={style.gradientHeading}> Ranked By Demand</h1>
      <p className={style.description}>
        Discover which careers are truly in demand - ranked by market
        availability, salary growth, and hiring velocity. Get the full roadmap:
        how to qualify, apply and land the offer.
      </p>
      <div className={style.searchContainer}>
        <svg
          className={style.searchIcon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          placeholder="Search jobs, skills, or industries..."
          className={style.searchBox}
        />
        <button className={style.exploreBtn}>Explore</button>
      </div>
    </main>
  );
}

export default Content;
