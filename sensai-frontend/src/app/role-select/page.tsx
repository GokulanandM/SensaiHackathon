"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";

const STORAGE_KEY = "sensai_user_role";

const roles = [
  {
    id: "student",
    title: "Student",
    tagline: "Learn & grow",
    description:
      "Enrol in courses, complete assignments and track your progress with AI-powered coaching that adapts to the way you think.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 4L44 14L24 24L4 14L24 4Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M4 14V30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M44 14L44 22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 18V34C12 34 16 38 24 38C32 38 36 34 36 34V18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    gradient: "from-blue-500/20 via-indigo-500/10 to-blue-600/20",
    border: "border-blue-500/40",
    hoverBorder: "hover:border-blue-400",
    accent: "text-blue-400",
    badge: "bg-blue-500/20 text-blue-300",
    ring: "ring-blue-500",
    cta: "bg-blue-600 hover:bg-blue-500",
    route: "/student",
  },
  {
    id: "mentor",
    title: "Mentor",
    tagline: "Guide & inspire",
    description:
      "Support learners through their journey, review submissions, give feedback and track cohort progress with real-time analytics.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="14" r="8" stroke="currentColor" strokeWidth="2.5" />
        <path d="M8 40C8 31.163 15.163 24 24 24C32.837 24 40 31.163 40 40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M34 32L30 36L28 34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    gradient: "from-purple-500/20 via-violet-500/10 to-purple-600/20",
    border: "border-purple-500/40",
    hoverBorder: "hover:border-purple-400",
    accent: "text-purple-400",
    badge: "bg-purple-500/20 text-purple-300",
    ring: "ring-purple-500",
    cta: "bg-purple-600 hover:bg-purple-500",
    route: "/mentor",
  },
  {
    id: "content_creator",
    title: "Content Creator",
    tagline: "Build & teach",
    description:
      "Design rich courses, craft AI-assisted quizzes and assignments, and publish structured learning paths for any cohort.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="6" width="36" height="36" rx="4" stroke="currentColor" strokeWidth="2.5" />
        <path d="M14 24H34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14 16H28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14 32H22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="36" cy="34" r="6" fill="#22c55e" opacity="0.8" />
        <path d="M34 34L35.5 35.5L38 33" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    gradient: "from-emerald-500/20 via-green-500/10 to-teal-500/20",
    border: "border-emerald-500/40",
    hoverBorder: "hover:border-emerald-400",
    accent: "text-emerald-400",
    badge: "bg-emerald-500/20 text-emerald-300",
    ring: "ring-emerald-500",
    cta: "bg-emerald-600 hover:bg-emerald-500",
    route: "/content-creator",
  },
  {
    id: "operator",
    title: "Operator",
    tagline: "Manage & scale",
    description:
      "Oversee your entire school — members, cohorts, courses and billing — from a single control panel built for administrators.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="8" stroke="currentColor" strokeWidth="2.5" />
        <path d="M24 4V10M24 38V44M4 24H10M38 24H44" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M9.37 9.37L13.6 13.6M34.4 34.4L38.63 38.63M38.63 9.37L34.4 13.6M13.6 34.4L9.37 38.63" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
    gradient: "from-amber-500/20 via-orange-500/10 to-amber-600/20",
    border: "border-amber-500/40",
    hoverBorder: "hover:border-amber-400",
    accent: "text-amber-400",
    badge: "bg-amber-500/20 text-amber-300",
    ring: "ring-amber-500",
    cta: "bg-amber-600 hover:bg-amber-500",
    route: "/operator",
  },
];

export default function RoleSelectPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [selected, setSelected] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [proceeding, setProceeding] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  const handleFlip = (id: string) => {
    setFlipped((prev) => (prev === id ? null : id));
  };

  const handleSelect = (id: string) => {
    setSelected(id);
    setFlipped(null);
  };

  const handleProceed = () => {
    if (!selected) return;
    setProceeding(true);
    const role = roles.find((r) => r.id === selected)!;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, selected);
    }
    router.push(role.route);
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="w-12 h-12 border-t-2 border-b-2 border-purple-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black flex flex-col items-center justify-start px-4 py-12">
      {/* Logo */}
      <div className="mb-2">
        <Image
          src="/images/sensai-logo-dark.svg"
          alt="SensAI"
          width={160}
          height={52}
          className="h-auto"
          priority
        />
      </div>

      {/* Header */}
      <div className="text-center mb-10 mt-4">
        <h1 className="text-3xl md:text-4xl font-light text-white">
          Who are you on{" "}
          <span className="text-purple-400">SensAI</span>?
        </h1>
        {session?.user?.name && (
          <p className="text-gray-400 mt-2 text-sm">
            Welcome, <span className="text-gray-200">{session.user.name}</span>. Pick your role to get started.
          </p>
        )}
        <p className="text-gray-500 text-xs mt-1">
          Hover a card to learn more · click to select
        </p>
      </div>

      {/* Flashcard grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full max-w-6xl mb-10">
        {roles.map((role) => {
          const isFlipped = flipped === role.id;
          const isSelected = selected === role.id;

          return (
            <div
              key={role.id}
              className="perspective-1000 h-64"
              onClick={() => isFlipped ? handleSelect(role.id) : handleFlip(role.id)}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d cursor-pointer ${isFlipped ? "rotate-y-180" : ""}`}
              >
                {/* Front face */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-2xl border bg-gradient-to-br ${role.gradient} ${isSelected ? `${role.border} ring-2 ${role.ring}` : `${role.border} ${role.hoverBorder}`} border transition-all duration-200 flex flex-col items-center justify-center gap-4 p-6 select-none`}
                >
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${role.cta}`}>
                        <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
                          <path d="M3 8L6.5 11.5L13 4.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    </div>
                  )}
                  <div className={role.accent}>{role.icon}</div>
                  <div className="text-center">
                    <h3 className="text-white text-lg font-semibold">{role.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${role.badge}`}>
                      {role.tagline}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs text-center">Tap to learn more</p>
                </div>

                {/* Back face */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border bg-gradient-to-br ${role.gradient} ${role.border} border p-5 flex flex-col justify-between select-none`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className={role.accent}>{role.icon}</span>
                      <h3 className="text-white font-semibold">{role.title}</h3>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{role.description}</p>
                  </div>
                  <button
                    className={`w-full py-2 rounded-xl text-sm font-medium text-white transition-colors ${role.cta} mt-3`}
                    onClick={(e) => { e.stopPropagation(); handleSelect(role.id); }}
                  >
                    Choose {role.title}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Proceed button */}
      <div className={`transition-all duration-300 ${selected ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        <button
          disabled={!selected || proceeding}
          onClick={handleProceed}
          className="px-10 py-3 rounded-full text-white font-medium text-sm bg-purple-600 hover:bg-purple-500 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {proceeding ? (
            <>
              <div className="w-4 h-4 border-t-2 border-white rounded-full animate-spin" />
              Setting up…
            </>
          ) : (
            <>
              Proceed as {selected ? roles.find((r) => r.id === selected)?.title : ""}
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
              </svg>
            </>
          )}
        </button>
      </div>

      {/* Inline 3D CSS */}
      <style jsx global>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
