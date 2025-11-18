import { redirect } from "next/navigation";

export default function HomePage() {
    // redirect to profile page
    redirect("/profile");
    return <></>;
}

