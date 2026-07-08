"use client";
import api from "@/lib/api";
import { useRef} from "react";
import { CircleCheck } from "lucide-react";

function VerifyOTP({verified,setVerified,verifying,setVerifying,emailRef,setMessage}){
    const otp=useRef(null);
    async function generateOTPHandler(){
        const email=emailRef?.current?.value;
        if (!email) {
        setMessage("Please enter your email first.");
        return;
    }
        try{
            const response = await api.post("/auth/generate-otp",{email:email});
            setMessage(response.data.message);
            setVerifying(true);
        }
        catch(e){
            setMessage(e?.response?.data?.detail || "Something went wrong");
            setVerifying(false);
        }
        
    }

    async function verifyOTPHandler(){
        const email=emailRef?.current?.value;
        if (!email) {
        setMessage("Please enter your email first.");
        return;
        }
        const code = otp.current.value.trim();

        if (code.length !== 6) {
            setMessage("Enter a valid 6-digit OTP.");
            return;
        }
        try{
            const response=await api.post("/auth/verify-otp",{otp:otp.current.value,email:email});
            setVerified(true);
            setMessage(response.data.message);
            setVerifying(false);
        }
        catch(e){
            const detail = e.response?.data?.detail;

            if(Array.isArray(detail)){
                setMessage(detail[0].msg);
            }else{
                setMessage(detail);
            }
        }
    }
    if (!verified && !verifying){
        return <span onClick={generateOTPHandler} className="text-sm hover:text-blue-700 hover:underline cursor-pointer">Generate OTP</span>
    }
    else if (!verified && verifying){
        return(
        <div className="flex">
            <input ref={otp} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" placeholder="Enter 6-digit OTP" required/>
            <button type="button" onClick={verifyOTPHandler}>Verify Now</button>
        </div>
        )
    }
    return <CircleCheck
      size={80}
      color="green"
      strokeWidth={2.5}
    />;
}

export default VerifyOTP;