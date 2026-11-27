"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "../lib/auth";
import { displayName } from "../lib/staff";

function getSessionUser(): User | null {
  const storedUser = window.localStorage.getItem("sessionUser");
  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as User;
  } catch {
    return null;
  }
}

const BACK_LABELS: Record<string, string> = {
  "/staff": "Back to dashboard",
  "/staff/manage-cars": "Back to manage cars",
  "/staff/manage-cars/edit": "Back to search",
  "/staff/manage-cars/remove": "Back to search",
  "/staff/reports": "Back to reports",
};

type StaffPageProps = {
  title: string;
  /** show "Welcome, <name>" under the title (dashboard) */
  welcome?: boolean;
  backHref?: string;
  /** wider page (search grids) */
  wide?: boolean;
  /** small centered card (dashboard / menus) */
  center?: boolean;
  /** don't wrap children in a white panel (page supplies its own cards) */
  bare?: boolean;
  children: ReactNode;
};

/** Wraps every staff page. Sends anyone who isn't a logged-in staff user to /login. */
export function StaffPage({ title, welcome, backHref, wide, center, bare, children }: StaffPageProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

/*Temporarily taking this out because always redirected to login page when trying to develop staff pages*/
  useEffect(() => {
    const u = getSessionUser();
    if (!u || u.role !== "staff") router.replace("/login");
    else setUser(u);
  }, [router]);

  if (!user) return <main className="page" />;



  
  /* Delete when finsihed: */
  /*
  useEffect(() => {
  setUser({ email: "staff@example.com", role: "staff" } as User);
}, []);
  */
  const back = backHref ? (
    <Link href={backHref} className="back">
      ← {BACK_LABELS[backHref] ?? "Back"}
    </Link>
  ) : null;

  if (center) {
    return (
      <main className="page page-center">
        <div className="shell shell-narrow">
          {back}
          <div className="panel panel-center">
            <h1 className="center-title">{title}</h1>
            {welcome && user && <p className="subtitle">Welcome, {displayName(user.email)}</p>}
            {children}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className={"shell" + (wide ? " shell-wide" : "")}>
        {back}
        <h1 className="page-title">{title}</h1>
        {bare ? children : <div className="panel">{children}</div>}
      </div>
    </main>
  );
}

function CarIcon() {
  return (
    <svg className="car-icon" viewBox="0 0 200 100" aria-hidden="true">
      <path
        d="M10 70 V62 Q10 56 16 55 L34 24 Q38 14 50 14 H128 Q138 14 146 24 L176 54 Q190 56 190 66 V70 Q190 74 186 74 H14 Q10 74 10 70 Z"
        fill="#a3b1c6"
      />
      <path d="M46 24 H62 V52 H36 Z" fill="#e8edf4" />
      <rect x="68" y="24" width="58" height="28" fill="#e8edf4" />
      <circle cx="55" cy="76" r="17" fill="#4a5a72" />
      <circle cx="55" cy="76" r="6" fill="#e8edf4" />
      <circle cx="145" cy="76" r="17" fill="#4a5a72" />
      <circle cx="145" cy="76" r="6" fill="#e8edf4" />
    </svg>
  );
}

export function VehicleImage({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <div className={"vimg vimg-" + size}>
      <CarIcon />
    </div>
  );
}