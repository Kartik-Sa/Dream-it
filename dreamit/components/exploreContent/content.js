import style from "./content.module.css"
function ContentJobs() {
  return (
    <main className={style.content}>
      <h1 className={style.perfectjob}>FIND A PERFECT JOB FOR YOU</h1>
      <h2>All Career options ranked by Global Demand</h2>
      <div className={style.searchoption}>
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
          placeholder="Search careers..."
          className={style.searchBox}
        />
        </div>
        <select className={style.filter}>
            <option>Demand</option>
            <option>Salary</option>
            <option>Easy Entry</option>
            <option>Growth</option>
        </select>
        </div>

    </main>
  );
}

export default ContentJobs;
