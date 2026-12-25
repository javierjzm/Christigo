import { Logo } from "@/components/ui";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-md content-start gap-6 px-4 py-6 sm:pt-16">
      <Logo href="/" />
      <main>{children}</main>
    </div>
  );
}
