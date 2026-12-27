import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Clock3, MapPin, User2, Star } from "lucide-react";
import { getMe } from "@/services/getMe";
import { getTechnicianBookings } from "@/app/(dashboardGroup)/_actions/technician";
import { StatusFilter } from "@/lib/type";
import { buildBookingStatCards, statusBadges, statusTabs } from "@/lib/bookingConstants";
import Pagination from "@/app/(publicGroup)/_components/categories/Pagination";

export default async function TechnicianBookingsPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string; page?: string }>;
}) {
    const user = await getMe();

    if (!user?.success) {
        redirect("/auth/login");
    }

    if (user.data?.role !== "TECHNICIAN") {
        redirect("/");
    }

    const params = await searchParams;
    const activeStatus = (params.status as StatusFilter) || "ALL";
    const currentPage = parseInt(params.page || "1", 10);
    const itemsPerPage = 10; // You can make this configurable

    // Fetch with pagination
    const [allBookingsResponse, filteredBookingsResponse] = await Promise.all([
        getTechnicianBookings(),
        getTechnicianBookings({
            ...(activeStatus === "ALL" ? undefined : { status: activeStatus }),
            page: currentPage.toString(),
            limit: itemsPerPage.toString(),
        }),
    ]);

    const allBookings = allBookingsResponse.data ?? [];
    const bookings = filteredBookingsResponse.data ?? [];
    const totalItems = filteredBookingsResponse.meta?.total || allBookings.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const stats = {
        total: allBookings.length,
        requested: allBookings.filter((booking) => booking.status === "REQUESTED").length,
        accepted: allBookings.filter((booking) => booking.status === "ACCEPTED").length,
        declined: allBookings.filter((booking) => booking.status === "DECLINED").length,
        paid: allBookings.filter((booking) => booking.status === "PAID").length,
        inProgress: allBookings.filter((booking) => booking.status === "IN_PROGRESS").length,
        completed: allBookings.filter((booking) => booking.status === "COMPLETED").length,
        cancelled: allBookings.filter((booking) => booking.status === "CANCELLED").length,
    };

    const statCards = buildBookingStatCards(stats).filter((item) => item.key !== "earnings");

    return (
        <div className="space-y-6">
            {/* Header - keep as is */}
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-sm font-medium text-primary dark:text-blue-500">Booking management</p>
                    <h1 className="mt-1 text-2xl font-bold text-foreground">Incoming booking requests</h1>
                    <p className="mt-1 text-sm text-foreground/80">Accept, decline, start, and complete assigned jobs from one place.</p>
                </div>
                <div className="max-w-72">
                    <Link href="/dashboard/technician/availability" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                        <CalendarDays className="h-4 w-4" />
                        Adjust schedule
                    </Link>
                </div>
            </div>

            {/* Stats Cards - keep as is */}
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {statCards.map((item) => {
                    const Icon = item.icon;

                    return ( // ${item.color}
                        <div key={item.key} className={`rounded-2xl border border-border bg-card p-5 shadow-sm bg-linear-to-br from-blue-700 to-blue-900 `}>
                            <div className="flex items-center gap-2">
                                <Icon className={`h-5 w-5 ${item.iconColor}`} />
                                <p className="text-sm font-semibold text-white">{item.label}</p>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-white">{item.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Tabs - keep as is but preserve page param */}
            <div className="flex flex-wrap justify-center md:justify-start gap-2 border-b border-border pb-4">
                {statusTabs.map((tab) => {
                    const isActive = activeStatus === tab.value;
                    const href = tab.value === "ALL"
                        ? "/dashboard/technician/bookings"
                        : `/dashboard/technician/bookings?status=${tab.value}`;

                    return (
                        <Link
                            key={tab.value}
                            href={href}
                            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all border ${isActive
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary dark:hover:text-blue-500"
                                }`}
                        >
                            <tab.icon className="h-4 w-4" />
                            {tab.label}
                        </Link>
                    );
                })}
            </div>

            {/* Bookings List */}
            <div className="space-y-4">
                {bookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-foreground/70 font-semibold shadow-sm">
                        No bookings found for the selected filter.
                    </div>
                ) : (
                    bookings.map((booking) => {
                        const hasReview = booking.review !== null && booking.review !== undefined;

                        return (
                            <div key={booking.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-lg font-semibold text-foreground">{booking.service?.title}</h3>
                                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadges[booking.status] || "bg-muted text-muted-foreground border-border"}`}>
                                                {booking.status}
                                            </span>
                                            {booking.status === "COMPLETED" && hasReview && (
                                                <span className="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-900/30 px-2.5 py-0.5 text-xs font-medium text-yellow-700 dark:text-yellow-300">
                                                    <Star className="h-3 w-3 mr-1 fill-yellow-500" />
                                                    Reviewed
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground dark:text-slate-300/85">
                                            <span className="flex items-center gap-1.5">
                                                <User2 className="h-4 w-4" />
                                                {booking.customer?.name || "Customer"}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock3 className="h-4 w-4" />
                                                {new Date(booking.scheduledAt).toLocaleString("en-US", {
                                                    weekday: "short",
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <MapPin className="h-4 w-4" />
                                                <span className="line-clamp-1 max-w-[24rem]">{booking.address}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-3 lg:min-w-56 lg:text-right">
                                        <p className="text-2xl font-bold text-primary dark:text-blue-500">${booking.totalAmount}</p>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <Link href={`/dashboard/technician/bookings/${booking.id}`} className="text-sm font-medium text-primary-foreground px-4 py-2 rounded-full bg-primary hover:bg-primary/90 transition">
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Add Pagination Component */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                itemLabel="bookings"
            />
        </div>
    );
}









// import Link from "next/link";
// import { redirect } from "next/navigation";
// import { CalendarDays, Clock3, MapPin, User2 } from "lucide-react";
// import { getMe } from "@/services/getMe";
// import { getTechnicianBookings } from "@/app/(dashboardGroup)/_actions/technician";
// import { TechnicianBookingActions } from "../_components/TechnicianBookingActions";
// import { StatusFilter } from "@/lib/type";
// import { statusBadges, statusTabs } from "@/lib/bookingConstants";

// export default async function TechnicianBookingsPage({
//     searchParams,
// }: {
//     searchParams: Promise<{ status?: string }>;
// }) {
//     const user = await getMe();

//     if (!user?.success) {
//         redirect("/auth/login");
//     }

//     if (user.data?.role !== "TECHNICIAN") {
//         redirect("/");
//     }

//     const params = await searchParams;
//     const activeStatus = (params.status as StatusFilter) || "ALL";

//     const [allBookingsResponse, filteredBookingsResponse] = await Promise.all([
//         getTechnicianBookings(),
//         getTechnicianBookings(activeStatus === "ALL" ? undefined : { status: activeStatus }),
//     ]);

//     const allBookings = allBookingsResponse.data ?? [];
//     const bookings = filteredBookingsResponse.data ?? [];

//     const stats = {
//         total: allBookings.length,
//         requested: allBookings.filter((booking) => booking.status === "REQUESTED").length,
//         accepted: allBookings.filter((booking) => booking.status === "ACCEPTED").length,
//         declined: allBookings.filter((booking) => booking.status === "DECLINED").length,
//         paid: allBookings.filter((booking) => booking.status === "PAID").length,
//         inProgress: allBookings.filter((booking) => booking.status === "IN_PROGRESS").length,
//         completed: allBookings.filter((booking) => booking.status === "COMPLETED").length,
//         cancelled: allBookings.filter((booking) => booking.status === "CANCELLED").length,
//     };

//     return (
//         <div className="space-y-6">
//             <div className="flex flex-col gap-4 rounded-2xl border bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
//                 <div>
//                     <p className="text-sm font-medium text-primary dark:text-blue-500">Booking management</p>
//                     <h1 className="mt-1 text-2xl font-bold text-gray-900">Incoming booking requests</h1>
//                     <p className="mt-1 text-sm text-gray-500">Accept, decline, start, and complete assigned jobs from one place.</p>
//                 </div>
//                 <Link href="/dashboard/technician/availability" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">
//                     <CalendarDays className="h-4 w-4" />
//                     Adjust schedule
//                 </Link>
//             </div>

//             <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
//                 {[
//                     { label: "Total Bookings", value: stats.total },
//                     { label: "Requested", value: stats.requested },
//                     { label: "Accepted", value: stats.accepted },
//                     { label: "Declined", value: stats.declined },
//                     { label: "Paid", value: stats.paid },
//                     { label: "In Progress", value: stats.inProgress },
//                     { label: "Completed", value: stats.completed },
//                     { label: "Cancelled", value: stats.cancelled },
//                 ].map((item) => (
//                     <div key={item.label} className="rounded-2xl border bg-white p-5 shadow-sm">
//                         <p className="text-sm text-gray-500">{item.label}</p>
//                         <p className="mt-2 text-3xl font-bold text-gray-900">{item.value}</p>
//                     </div>
//                 ))}
//             </div>

//             <div className="flex flex-wrap gap-2 border-b pb-4">
//                 {statusTabs.map((tab) => {
//                     const isActive = activeStatus === tab.value;
//                     return (
//                         <Link
//                             key={tab.value}
//                             href={tab.value === "ALL" ? "/dashboard/technician/bookings" : `/dashboard/technician/bookings?status=${tab.value}`}
//                             className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all border ${
//                                 isActive
//                                     ? "border-primary bg-primary text-white"
//                                     : "border-gray-200 bg-white text-gray-600 hover:border-primary/40 hover:text-primary dark:hover:text-blue-500"
//                             }`}
//                         >
//                             <tab.icon className="h-4 w-4" />
//                             {tab.label}
//                         </Link>
//                     );
//                 })}
//             </div>

//             <div className="space-y-4">
//                 {bookings.length === 0 ? (
//                     <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-gray-500 shadow-sm">
//                         No bookings found for the selected filter.
//                     </div>
//                 ) : (
//                     bookings.map((booking) => (
//                         <div key={booking.id} className="rounded-2xl border bg-white p-5 shadow-sm">
//                             <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
//                                 <div className="space-y-2">
//                                     <div className="flex flex-wrap items-center gap-2">
//                                         <h3 className="text-lg font-semibold">{booking.service?.title}</h3>
//                                         <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadges[booking.status] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
//                                             {booking.status}
//                                         </span>
//                                     </div>

//                                     <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
//                                         <span className="flex items-center gap-1.5">
//                                             <User2 className="h-4 w-4" />
//                                             {booking.customer?.name || "Customer"}
//                                         </span>
//                                         <span className="flex items-center gap-1.5">
//                                             <Clock3 className="h-4 w-4" />
//                                             {new Date(booking.scheduledAt).toLocaleString("en-US", {
//                                                 weekday: "short",
//                                                 year: "numeric",
//                                                 month: "short",
//                                                 day: "numeric",
//                                                 hour: "2-digit",
//                                                 minute: "2-digit",
//                                             })}
//                                         </span>
//                                         <span className="flex items-center gap-1.5">
//                                             <MapPin className="h-4 w-4" />
//                                             <span className="line-clamp-1 max-w-[24rem]">{booking.address}</span>
//                                         </span>
//                                     </div>

//                                     <p className="text-sm text-gray-500">
//                                         {booking.notes || "No notes provided by the customer."}
//                                     </p>
//                                 </div>

//                                 <div className="space-y-3 lg:min-w-56 lg:text-right">
//                                     <p className="text-2xl font-bold text-primary dark:text-blue-500">${booking.totalAmount}</p>
//                                     {/* <TechnicianBookingActions bookingId={booking.id} currentStatus={booking.status} /> */}
//                                 </div>
//                             </div>

//                             <div className="flex justify-end">
//                                 <Link href={`/dashboard/technician/bookings/${booking.id}`} className="text-sm font-medium text-white px-4 py-2 rounded-full bg-primary">
//                                     Open details
//                                 </Link>
//                             </div>
//                         </div>
//                     ))
//                 )}
//             </div>
//         </div>
//     );
// }
