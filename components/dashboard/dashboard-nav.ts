import {
    CalendarDays,
    Clock3,
    FolderTree,
    LayoutDashboard,
    Mail,
    MessageCircle,
    Users,
    Wrench,
    type LucideIcon,
} from "lucide-react";

export type DashboardRole = "ADMIN" | "CUSTOMER" | "TECHNICIAN";

export type DashboardNavItem = {
    href: string;
    label: string;
    icon: LucideIcon;
    exact?: boolean;
    altHrefs?: string[];
};

export type DashboardNavGroup = {
    label: string;
    items: DashboardNavItem[];
};

const customerPrefix = "/dashboard/customer";
const technicianPrefix = "/dashboard/technician";
const adminPrefix = "/dashboard/admin";

export const dashboardNav: Record<DashboardRole, DashboardNavGroup[]> = {
    ADMIN: [
        {
            label: "Workspace",
            items: [
                { href: `${adminPrefix}`, label: "Overview", icon: LayoutDashboard, exact: true },
                { href: `${adminPrefix}/users`, label: "Users", icon: Users },
                { href: `${adminPrefix}/bookings`, label: "Bookings", icon: CalendarDays },
                { href: `${adminPrefix}/categories`, label: "Categories", icon: FolderTree },
                { href: `${adminPrefix}/contacts`, label: "Messages", icon: Mail, exact: true },
            ],
        },
    ],
    CUSTOMER: [
        {
            label: "Workspace",
            items: [
                { href: `${customerPrefix}`, label: "Overview", icon: LayoutDashboard, exact: true },
                { href: `${customerPrefix}/bookings`, label: "My Bookings", icon: CalendarDays },
                { href: `${customerPrefix}/contacts`, label: "Support", icon: MessageCircle, exact: true },
            ],
        },
        {
            label: "Shortcuts",
            items: [{ href: "/services", label: "Browse Services", icon: Wrench, exact: true }],
        },
    ],
    TECHNICIAN: [
        {
            label: "Workspace",
            items: [
                { href: `${technicianPrefix}`, label: "Overview", icon: LayoutDashboard, exact: true },
                { href: `${technicianPrefix}/bookings`, label: "Bookings", icon: CalendarDays },
                { href: `${technicianPrefix}/availability`, label: "Availability", icon: Clock3 },
                { href: `${technicianPrefix}/services`, label: "Services", icon: Wrench },
                { href: `${technicianPrefix}/contacts`, label: "Support", icon: Mail },
            ],
        },
    ],
};

export const dashboardRoleLabel: Record<DashboardRole, string> = {
    ADMIN: "Admin console",
    CUSTOMER: "Customer portal",
    TECHNICIAN: "Technician workspace",
};

export const dashboardQuickLinks: Record<
    DashboardRole,
    { profile: string; updateProfile: string; activity: string }
> = {
    ADMIN: {
        profile: `${adminPrefix}/profile`,
        updateProfile: `${adminPrefix}/update-profile`,
        activity: `${adminPrefix}/bookings`,
    },
    CUSTOMER: {
        profile: `${customerPrefix}/profile`,
        updateProfile: `${customerPrefix}/update-profile`,
        activity: `${customerPrefix}/bookings`,
    },
    TECHNICIAN: {
        profile: `${technicianPrefix}/profile`,
        updateProfile: `${technicianPrefix}/updated-profile`,
        activity: `${technicianPrefix}/bookings`,
    },
};
