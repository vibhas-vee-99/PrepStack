import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Button } from "./ui/button";
import { ChevronDown, FileText, GraduationCap, LayoutDashboard, Mic, PenBox, LayoutGrid } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { checkUser } from "@/lib/checkUser";

const Header = async () => {
  await checkUser();//everytime it checks if user exists in db else creates new user


  return (
    <header className="site-header fixed top-0 w-full z-50">
      <nav className="flex items-center justify-between h-16">
        <Link href="/" aria-label="PrepStack home" className="brand-link">
          <Image src="/stack.svg" width={32} height={32} alt="" />
          PrepStack
        </Link>

        <div className="flex items-center space-x-2 md:space-x-4">
          <SignedIn>
            <Button variant="outline" asChild>
              <Link href="/dashboard" aria-label="Industry Insights">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden md:block">
                  Industry Insights
                </span>
              </Link>
            </Button>


            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button aria-label="Growth Tools">
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden md:block">
                    Growth Tools
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="growth-menu surface-elevated">
                <DropdownMenuItem asChild>
                  <Link href="/resume" className="flex items-center gap-2" >
                    <FileText className="h-4 w-4" />
                    <span>
                      Build Resume
                    </span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild><Link href="/ai-cover-letter" className="flex items-center gap-2" >
                  <PenBox className="h-4 w-4" />
                  <span>
                    Cover Letter
                  </span>
                </Link></DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/interview" className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    <span>Interview Practice</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/voice-interview" className="flex items-center gap-2">
                    <Mic className="h-4 w-4" />
                    <span>AI Voice Interview</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SignedIn>
          <SignedOut>
            <SignInButton>
              <Button variant="outline">Sign In</Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton
              appearance={{
                elements: { //increasing user circle sign in button
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-x1",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
            />
          </SignedIn>
        </div>
      </nav>



    </header >
  )
};
export default Header;
