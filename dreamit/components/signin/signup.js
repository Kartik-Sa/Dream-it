"use client";
import { useRef, useState } from "react";
import style from "./signup.module.css";
import api from "@/lib/api";
import VerifyOTP from "./otp";
function SignUp({login}) {
  const fnameRef = useRef(null);
  const lnameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [verified,setVerified]=useState(false);
  const [verifying,setVerifying]=useState(false);
  const props={verified,setVerified,verifying,setVerifying,setMessage,emailRef};
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        Fname: fnameRef.current.value,
        Lname: lnameRef.current.value,
        email: emailRef.current.value,
        password: passwordRef.current.value,
      };
      const response = await api.post("/auth/signup", payload);
      setMessage(response.data.message);
      fnameRef.current.value = "";
      lnameRef.current.value = "";
      emailRef.current.value = "";
      passwordRef.current.value = "";
      setError(false);
      setVerified(false);
      setVerifying(false);
    } catch (e) {
      console.log(e.response?.data);

      const detail = e.response?.data?.detail;

      if (Array.isArray(detail)) {
          setMessage(detail[0].msg);
      } else {
          setMessage(detail || "Something went wrong");
      }

      setError(true);
    }
  }

  return (
    <>
      {message !== "" ? (
        <h1 className={error ? `${style.failed}` : `${style.created}`}>
          {message}
        </h1>
      ) : null}
      <h2>Create an account</h2>
      <p>Already Have account? <span onClick={login} className={style.login}>Log in</span></p>
      <form className={style.details} onSubmit={handleSubmit}>
        <div className={style.name}>
          <input
            type="text"
            placeholder="Fname"
            ref={fnameRef}
            className={style.ip}
          />
          <input
            type="text"
            placeholder="Lname"
            ref={lnameRef}
            className={style.ip}
          />
        </div>
        <div className="flex gap-1">
        <input
          placeholder="E-mail"
          type="email"
          ref={emailRef}
          className={style.ip}
          disabled={verified||verifying}
        />
        <VerifyOTP {...props}/>
        </div>
        <input
          placeholder="Enter your password"
          ref={passwordRef}
          type="password"
          className={style.ip}
        />
        <button type="submit" disabled={!verified} className={style.btn}>
          Create Account
        </button>
      </form>
    </>
  );
}

export default SignUp;
