import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">Sahifa topilmadi</h1>
      <p className="max-w-md text-muted-foreground">
        Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko&apos;chirilgan.
      </p>
      <Link href="/" className={buttonVariants()}>
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
