import { getMyContacts } from "@/app/(publicGroup)/_actions/contact";
import { Suspense } from "react";
import ContactSkeleton from "../../admin/_components/contacts/ContactSkeleton";
import CustomerContactList from "../../customer/_components/contact/CustomerContactList";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export default async function TechnicianContactsPage() {
    const result = await getMyContacts({
        limit: 10,
        page: 1,
        sortBy: "createdAt",
        sortOrder: "desc"
    });

    return (
        <div className="container mx-auto">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">My Messages</h1>
                    <p className="mt-1 text-sm text-foreground/80 sm:text-base">
                        View all your contact messages and replies from our team
                    </p>
                </div>
                <Button asChild className="w-full gap-2 sm:w-auto">
                    <Link href={"/contact"}>
                        <MessageSquare className="h-4 w-4" />
                        Contact
                    </Link>
                </Button>
            </div>

            <Suspense fallback={<ContactSkeleton />}>
                <CustomerContactList initialData={result} />
            </Suspense>
        </div>
    );
}
