"use client";

import api from "@/lib/api";
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext=createContext(null);
export function AuthProvider({children}){
    const [user,setUser]=useState(null);
    const [loading,setLoading]=useState(true);
    useEffect(()=>{
        api.get('/auth/me')
            .then((res)=>{
                setUser(res.data);
            })
            .catch(()=>{
                setUser(null);
            })
            .finally(()=>{
                setLoading(false);
            });
    },[]);
    return (
        <AuthContext.Provider value={{ user, setUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth=()=>useContext(AuthContext);