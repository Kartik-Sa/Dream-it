"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import style from "./content.module.css";
import api from "@/lib/api";
import Link from "next/link";

function ContentJobs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentFilter = searchParams.get("filter") || "Salary";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);

  const [localQuery, setLocalQuery] = useState(currentSearch);

  const [jobs, setJobs] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 12;

  const createQueryString = useCallback(
    (name, value) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams],
  );

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (localQuery !== currentSearch) {
        const params = new URLSearchParams(searchParams.toString());
        if (localQuery) params.set("search", localQuery);
        else params.delete("search");

        params.set("page", "1");
        router.push(`${pathname}?${params.toString()}`);
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [localQuery, currentSearch, pathname, router, searchParams]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get("/api/jobs", {
          params: {
            search: currentSearch,
            filter: currentFilter,
            page: currentPage,
            limit: limit,
          },
        });
        setJobs(response.data.items);
        setTotalPages(response.data.total_pages);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };

    fetchJobs();
  }, [currentSearch, currentFilter, currentPage]);

  const handleFilterChange = (e) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("filter", e.target.value);
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (newPage) => {
    router.push(`${pathname}?${createQueryString("page", newPage.toString())}`);
  };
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
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            type="text"
            placeholder="Search careers..."
            className={style.searchBox}
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
          />
        </div>

        <select
          className={style.filter}
          value={currentFilter}
          onChange={handleFilterChange}
        >
          <option value="Demand">Demand</option>
          <option value="Salary">Salary</option>
          <option value="Easy Entry">Easy Entry</option>
          <option value="Growth">Growth</option>
        </select>
      </div>

      <div className={style.jobs}>
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <Link
              key={job.id}
              href={`/career/${job.id}`}
              className={style.card}
              style={{
                backgroundImage: `
            linear-gradient(
              rgba(0,0,0,0.25),
              rgba(0,0,0,0.75)
            ),
            url(${job.image_url})
          `,
              }}
              prefetch={false}
              onMouseEnter={() => {
                router.prefetch(`/career/${job.id}`);
              }}
            >
              <div className={style.cardContent}>
                <span className={style.categoryTag}>{job.category}</span>

                <h2>{job.title}</h2>

                <div className={style.metrics}>
                  <p>💰 ${job.salary.toLocaleString()}</p>
                  <p>📈 {job.demand_score}/100</p>
                  <p>🚀 {job.growth_rate}%</p>
                  <p>🚧 {job.entry_barrier}</p>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <p>No careers found matching your search.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className={style.pagination}>
          <button
            className={style.pageBtn}
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => handlePageChange(i + 1)}
              className={
                currentPage === i + 1 ? style.activePage : style.pageBtn
              }
            >
              {i + 1}
            </button>
          ))}

          <button
            className={style.pageBtn}
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}

export default ContentJobs;
