"use client"
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";


export function AuthGuard({children}: {children:React.ReactNode}){
const router = useRouter();
const {isAuthenticated, isLoading } =useAuthStore()

useEffect(() => {
  if(!isLoading && !isAuthenticated){
    router.replace('/auth/login');
  }
}, [isAuthenticated, isLoading, router])


if(isLoading){
    return <div> Checkeing Auth ...</div>
}
if(!isAuthenticated) return null;


return <>{children}</>
}