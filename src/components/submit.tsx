"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, pending, plain, name, value }: {
  children: React.ReactNode; pending?: string; plain?: boolean; name?: string; value?: string;
}) {
  const status = useFormStatus();
  return (
    <button className={`btn ${plain ? "btn-plain" : ""}`} disabled={status.pending} name={name} value={value}>
      {status.pending && pending ? pending : children}
    </button>
  );
}
