"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";

export function BookingSearchBar() {
    const pathName = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();

    const debouncedReference = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleChange = (value: string) => {
        if (debouncedReference.current) {
            clearTimeout(debouncedReference.current);
        }

        debouncedReference.current = setTimeout(() => {
            const params = new URLSearchParams();

            if (value) {
                params.set("searchTerm", value);
            } else {
                params.delete("searchTerm");
            }

            router.replace(`${pathName}?${params.toString()}`);
        }, 500);
    };

    return (
        <div className="relative w-full lg:max-w-sm">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground dark:text-slate-300/85" />
            <Input
                defaultValue={searchParams.get("searchTerm") ? searchParams.get("searchTerm")?.toString() : ""}
                onChange={(e) => { handleChange(e.target.value) }}
                placeholder="Search bookings by address"
                className="pl-9"
            />
        </div>
    );
}
