"use client";
import { useState } from "react";
import Signin from "./signin";
import SignUp from "./signup";
import style from "./signup.module.css"

function Signin_up({close}){
    const [login,setLogin]=useState(false);
    return(
    <div className={style.overlay}>
      <div className={style.container}>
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
          className={style.cross}
          onClick={close}
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
        {!login?<SignUp login={()=>setLogin(true)} close={close} className={style.login}/>:<Signin login={()=>setLogin(false)} close={close}/>}
      </div>
    </div>
    )
}

export default Signin_up;