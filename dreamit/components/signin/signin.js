"use client";
import { useRef,useState } from "react";
import style from "./signup.module.css";
import api from "@/lib/api";
import { useAuth } from "@/context/authcontext";
import { useRouter } from "next/navigation";
function Signin({login,close}) {
    const emailRef=useRef(null);
    const passwordRef=useRef(null);
    const [message,setMessage]=useState("");
    const {user,setUser}=useAuth();
    const router=useRouter();
    async function loginhandler(e){
        e.preventDefault();
        try{
            const payload={
            email:emailRef.current.value,
            password:passwordRef.current.value
            };
            const response= await api.post('/auth/login',payload);
            setUser(response.data);
            setMessage("Login Successfully");
            setTimeout(()=>{
              close();
              router.refresh();
            },450);
        }
        catch(e){
          setMessage(e.response?.data?.detail|| "Something went wrong");
        }
    }
  return (
    <>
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
        className={style.arrow}
        onClick={login}
      >
        <path d="M19 12H5" />
        <path d="M12 19l-7-7 7-7" />
      </svg>
      <h2>Login with your credentials</h2>
      <form className={style.details} onSubmit={loginhandler}>
        <input
          placeholder="Enter your email address"
          type="email"
          className={style.ip}
          ref={emailRef}
        />
        <input
          placeholder="Enter your password"
          type="password"
          className={style.ip}
          ref={passwordRef}
        />
        <button type="submit" className={style.btn}>
          Log in
        </button>
      </form>
      <h1>{message}</h1>
    </>
  );
}

export default Signin;
