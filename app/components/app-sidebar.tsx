import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "~/components/ui/sidebar"

import {
  LayoutDashboard,
  TrendingUp,
  ArrowLeftRight,
  FileText,
  DollarSign,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronsUpDown,
  User,
  CreditCard,
  Bell,
  LogOut,
  Plus,
} from "lucide-react"

import { NavLink } from "react-router"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { cn } from "~/lib/utils"

const mainLinks = [
  {
    group: "Analysis",
    links: [
      { label: "Overview", to: "/", icon: <LayoutDashboard /> },
      { label: "Cashflow Forecast", to: "/forecast", icon: <TrendingUp /> },
      { label: "Reconciliation", to: "/reconciliation", icon: <ArrowLeftRight /> },
      { label: "Invoices", to: "/invoices", icon: <FileText /> },
    ],
  },
  {
    group: "Markets",
    links: [
      { label: "FX & Markets", to: "/fx", icon: <DollarSign /> },
      { label: "Reports", to: "/reports", icon: <BarChart3 /> },
    ],
  },
]

const footerLinks = [
  { label: "Settings", to: "/settings", icon: <Settings /> },
  { label: "Help", to: "/help", icon: <HelpCircle /> },
]

function SidebarNavLink({
  to,
  icon,
  label,
}: {
  to: string
  icon: React.ReactNode
  label: string
}) {
  return (
    <NavLink to={to} end>
      {({ isActive }) => (
        <SidebarMenuButton asChild isActive={isActive}>
          <div className="flex w-full items-center gap-2">
            {icon}
            <span className="truncate">{label}</span>
          </div>
        </SidebarMenuButton>
      )}
    </NavLink>
  )
}

type Team = {
  id: string
  name: string
  plan: string
  icon: React.ComponentType<{ className?: string }>
  iconTileClassName: string
}

function SidebarTeamSwitcher() {
  const { isMobile } = useSidebar()

  const teams = [
    {
      id: "blue-ocean",
      name: "Blue Ocean Corp.",
      plan: "Enterprise",
      icon: LayoutDashboard,
      accent: "text-sky-500",
      accentBg: "bg-sky-500/15",
      accentBorder: "border-sky-500/25",
    },
    {
      id: "blue-group",
      name: "Blue Grp.",
      plan: "Pro",
      icon: BarChart3,
      accent: "text-emerald-500",
      accentBg: "bg-emerald-500/15",
      accentBorder: "border-emerald-500/25",
    },
    {
      id: "evil-corp",
      name: "Evil Corp.",
      plan: "Free",
      icon: DollarSign,
      accent: "text-violet-500",
      accentBg: "bg-violet-500/15",
      accentBorder: "border-violet-500/25",
    },
  ] as const

  const [activeTeamId, setActiveTeamId] = React.useState<(typeof teams)[number]["id"]>(
    teams[0].id,
  )

  const active = teams.find((t) => t.id === activeTeamId) ?? teams[0]
  const ActiveIcon = active.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" className="w-full select-none">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className={cn(
                "flex size-9 items-center justify-center rounded-lg border",
                "bg-sidebar-accent/30 border-sidebar-border",
                active.accentBg,
                active.accentBorder,
              )}
            >
              <ActiveIcon className={cn("size-4", active.accent)} />
            </div>

            <div className="min-w-0 flex-1 text-left">
              <div className="truncate text-sm font-semibold">{active.name}</div>
              <div className="truncate text-xs text-muted-foreground">{active.plan}</div>
            </div>
          </div>

          <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-lg"
        side={isMobile ? "bottom" : "right"}
        align="start"
        sideOffset={8}
      >
        <DropdownMenuLabel className="text-xs text-muted-foreground">Teams</DropdownMenuLabel>

        <DropdownMenuGroup>
          {teams.map((t, idx) => {
            const isActive = t.id === activeTeamId
            const Icon = t.icon

            return (
              <DropdownMenuItem
                key={t.id}
                onSelect={() => setActiveTeamId(t.id)}
                className={cn(
                  "flex items-center gap-3",
                  "focus:bg-accent focus:text-accent-foreground",
                )}
              >
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md border",
                    "bg-muted/30 border-sidebar-border",
                    isActive ? cn(t.accentBg, t.accentBorder) : "",
                  )}
                >
                  <Icon className={cn("size-4", isActive ? t.accent : "text-muted-foreground")} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{t.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{t.plan}</div>
                </div>

                <div className="text-xs text-muted-foreground">
                  {isActive ? "Active" : `⌘${idx + 1}`}
                </div>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={() => console.log("Add team")} className="gap-2">
          <Plus className="size-4" />
          Add team
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}


function SidebarUserMenu() {
  const { isMobile } = useSidebar()

  const user = {
    name: "Sheedh",
    email: "sheedh.mashood@gmail.com",
    avatarUrl: "",
    initials: "SM",
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" className="w-full">
          <Avatar className="size-8 rounded-md">
            <AvatarImage src={user.avatarUrl} alt={user.name} />
            <AvatarFallback className="rounded-md">{user.initials}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
            <div className="truncate text-sm font-semibold">{user.name}</div>
            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
          </div>

          <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
        side={isMobile ? "bottom" : "right"}
        align="end"
        sideOffset={8}
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-2 py-2">
            <Avatar className="size-9 rounded-md">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className="rounded-md">{user.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{user.name}</div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => console.log("Profile")}>
            <User className="mr-2 size-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => console.log("Billing")}>
            <CreditCard className="mr-2 size-4" />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => console.log("Notifications")}>
            <Bell className="mr-2 size-4" />
            Notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={() => console.log("Logout")}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 size-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="px-2 pt-2">
          <SidebarTeamSwitcher />
        </div>

        <div className="px-2 py-2">
          <div className="text-sm font-semibold">Treasury & Ledger</div>
          <div className="text-xs text-muted-foreground">Insights Dashboard</div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {mainLinks.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel>{group.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.links.map((link) => (
                  <SidebarMenuItem key={link.to}>
                    <SidebarNavLink to={link.to} icon={link.icon} label={link.label} />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {footerLinks.map((link) => (
            <SidebarMenuItem key={link.to}>
              <SidebarNavLink to={link.to} icon={link.icon} label={link.label} />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarSeparator />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail className="hidden md:flex" />
    </Sidebar>
  )
}
