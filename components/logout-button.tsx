"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function LogoutButton() {
  const router=useRouter();
  const [error,setError]=useState("");
  const logout=async()=>{
    try{
      const result=await fetch("/api/pilot-auth/logout",{method:"POST"});
      if(!result.ok) throw new Error("Logout failed");
      router.replace("/auth/login");router.refresh();
    }catch{setError("Logout failed. Please retry.");}
  };
  return <div><Button onClick={logout}>Logout</Button>{error&&<p role="alert">{error}</p>}</div>;
}
