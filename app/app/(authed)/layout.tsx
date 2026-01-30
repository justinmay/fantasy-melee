"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, Home, LogOut, Settings, Trophy } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getSidebarData, logout } from "./actions";

type SidebarData = {
  username: string;
  avatar: string | null;
  leagues: { id: string; name: string }[];
};

export default function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [data, setData] = useState<SidebarData | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    getSidebarData().then(setData);
  }, []);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b px-4 py-3">
          <a href="/home" className="font-semibold">Fantasy Melee</a>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <a href="/home">
                      <Home />
                      <span>Home</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Leagues</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {data?.leagues.map((league) => (
                  <SidebarMenuItem key={league.id}>
                    <SidebarMenuButton asChild>
                      <a href={`/league/${league.id}`}>
                        <Trophy />
                        <span>{league.name}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              {mounted ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton>
                      <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-primary text-xs font-semibold overflow-hidden shrink-0">
                        {data?.avatar ? (
                          <img
                            src={`data:image/jpeg;base64,${data.avatar}`}
                            alt={data.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          data?.username?.charAt(0).toUpperCase() ?? "?"
                        )}
                      </div>
                      <span>{data?.username ?? "..."}</span>
                      <ChevronUp className="ml-auto" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" className="w-[--radix-popper-anchor-width]">
                    <DropdownMenuItem asChild>
                      <a href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        Player Settings
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <SidebarMenuButton>
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-primary text-xs font-semibold overflow-hidden shrink-0">
                    {data?.avatar ? (
                      <img
                        src={`data:image/jpeg;base64,${data.avatar}`}
                        alt={data?.username ?? ""}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      data?.username?.charAt(0).toUpperCase() ?? "?"
                    )}
                  </div>
                  <span>{data?.username ?? "..."}</span>
                  <ChevronUp className="ml-auto" />
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="overflow-auto">
        <main className="flex-1 p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
