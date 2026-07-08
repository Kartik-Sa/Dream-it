"use client";
import Link from "next/link";
import style from "./nav.module.css";
import { useState } from "react";
import Signin_up from "../signin/signin_up";
import Sidebar from "./sidebar/sidebar";
import { useAuth } from "@/context/authcontext";
import { User } from "lucide-react";


function Navigation() {
  const [open, setOpen] = useState(false);
  const [side,setSide]=useState(false);
  const {user,setUser,loading}=useAuth();
  return (
    <>
      <Sidebar open={side} close={()=>setSide(false)}/>
      <nav className={style.navg}>
        <div className="">
          <ul className={style.line}>
            <li onClick={()=>{setSide(true)}}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </li>
            <li className={style.name}>
              DREAM <span className={style.it}>IT</span>
            </li>
          </ul>
        </div>
        <div className={style.items}>
          <ul className={style.line}>
            <li>
              <Link href="/explore">Explore Jobs</Link>
            </li>
            <li>Roadmaps</li>
            <li>Salary Insights</li>
            <li>Community</li>
          </ul>
        </div>
          {
            (user)?
            <div className={style.profile}>
            <div className={style.profile_intro}>
            <User size={24} color="white"/>
            <h2 className={style.welcome_pc}>Welcome, {user.name} 👋</h2>
            </div>
            <div className={style.dropdown}>
              <ul className={style.profile_options}>
                <li className={style.welcome_mobile}>Welcome, {user.name} 👋</li>
                <hr className={style.welcome_mobile}></hr>
                <li>My Profile</li>
                <li>Account Settings</li>
                <li><button className={style.signout}>Sign out</button></li>
              </ul>
            </div>
            </div>
            :
            <div className={style.btns}>
            <button className={style.signinbutton} onClick={() => setOpen(true)}>Sign In</button>
            <button className={style.started}>Get Started Free</button>
            </div>
          }
      </nav>
      {open ? <Signin_up close={() => setOpen(false)} /> : null}
    </>
  );
}

export default Navigation;
