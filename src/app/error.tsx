"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">Kutilmagan xatolik yuz berdi</h1>
      <p className="max-w-md text-muted-foreground">
        Sahifani yuklashda muammo chiqdi. Qayta urinib ko&apos;ring yoki bosh sahifaga qayting.
      </p>
      <div className="flex gap-3">
        <Button onClick={() => unstable_retry()}>Qayta urinish</Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Bosh sahifa
        </Link>
      </div>
    </div>
  );
}
