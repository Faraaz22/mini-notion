import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"


export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#191919] text-[#37352f] dark:text-[#d4d4d4]">
      <header className="flex h-16 items-center justify-between px-6 lg:px-12 sticky top-0 bg-white/80 dark:bg-[#191919]/80 backdrop-blur-sm z-50">
        <div className="flex items-center gap-2 font-bold text-xl">
          <div className="h-8 w-8 rounded-md bg-black dark:bg-white flex items-center justify-center text-white dark:text-black font-serif text-lg">
            N
          </div>
          <span className="font-semibold tracking-tight">Notion</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" className="hover:bg-black/5 dark:hover:bg-white/5 font-medium">
              Dashboard
            </Button>
          </Link>
          <div className="h-4 w-[1px] bg-black/10 dark:bg-white/10 mx-1" />
          <Link href="/auth/login">
            <Button variant="ghost" className="hover:bg-black/5 dark:hover:bg-white/5">Log in</Button>
          </Link>
          <Link href="/auth/register">
            <Button className="bg-black text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/90">
              Register
            </Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pb-20 pt-10">
        <h1 className="font-bold text-5xl sm:text-6xl md:text-7xl tracking-tight mb-6 max-w-4xl">
          Write, plan, share.<br />
          With AI at your side.
        </h1>
        <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-2xl font-medium">
          Notion is the connected workspace where better, faster work happens.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/register">
            <Button size="lg" className="h-12 px-8 text-lg bg-black text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/90">
              Get Notion free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
              Open Dashboard
            </Button>
          </Link>
        </div>
        
      
      </main>
    </div>
  )
}
