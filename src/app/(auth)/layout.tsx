import { Logo } from "@/components/ui";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-md content-start gap-8 px-4 py-8 sm:pt-20">
      <Logo href="/" />
      <main>{children}</main>
    </div>
  );
}
