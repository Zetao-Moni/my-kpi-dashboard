"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, LayoutDashboard, RadioTower } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useKpi } from "@/components/kpi-provider";

export function ControlTowerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data } = useKpi();

  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-2 py-1">
            <RadioTower className="size-5 text-sidebar-primary" />
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold tracking-tight">
                Control Tower
              </span>
              <span className="text-xs text-muted-foreground">Call Center KPI</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>ナビゲーション</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/"}
                    tooltip="Dashboard"
                    render={<Link href="/" />}
                  >
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/operators"}
                    tooltip="Operators"
                    render={<Link href="/operators" />}
                  >
                    <Headphones />
                    <span>Operators</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="text-sm font-medium text-muted-foreground">
            {pathname === "/operators" ? "オペレーター" : "ダッシュボード"}
          </div>
        </header>
        <div className="flex flex-1 flex-col">
          {data?.isCritical && (
            <div className="border-b border-destructive/40 bg-destructive/15 px-4 py-2">
              <Alert
                variant="destructive"
                className="border-destructive/60 bg-destructive/20 text-destructive-foreground"
              >
                <AlertTitle>アラート</AlertTitle>
                <AlertDescription>
                  ⚠️ 待ち呼が滞留しています（現在 {data.queueCount} 件）
                </AlertDescription>
              </Alert>
            </div>
          )}
          <div className="flex flex-1 flex-col p-4 md:p-6">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
