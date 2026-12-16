import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, HardDrive, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Dashboard } from "@/components/study/Dashboard";
import { History } from "@/components/study/History";
import { SessionFormDialog } from "@/components/study/SessionFormDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useStudyStore } from "@/hooks/use-study-store";
import {
  formatDate,
  getSmartAlerts,
  SUBJECT_SUGGESTIONS,
  type SessionFilters,
  type SessionInput,
  type StudySession,
} from "@/lib/study";
import { getTodayKey } from "@/lib/study";

const historySearchSchema = z.object({
  q: z.string().default("").catch(""),
  subject: z.string().default("").catch(""),
  from: z.string().default("").catch(""),
  to: z.string().default("").catch(""),
});

export const Route = createFileRoute("/")({
  validateSearch: historySearchSchema,
  head: () => ({
    meta: [
      { title: "StudySprint — Smart Study Planner" },
      {
        name: "description",
        content:
          "Log study sessions, spot subjects needing revision and reach your weekly study-hours goal with StudySprint.",
      },
      { property: "og:title", content: "StudySprint — Smart Study Planner" },
      {
        property: "og:description",
        content:
          "Turn daily study logs into a clearer week, useful feedback and timely revision reminders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const {
    sessions,
    goalHours,
    ready,
    storageMessage,
    addSession,
    updateSession,
    deleteSession,
    setGoalHours,
  } = useStudyStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [addOpen, setAddOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [deletingSession, setDeletingSession] = useState<StudySession | null>(null);

  const today = ready ? getTodayKey() : "";
  const filters: SessionFilters = {
    q: search.q,
    subject: search.subject,
    from: search.from,
    to: search.to,
  };
  const subjects = [
    ...new Set([...SUBJECT_SUGGESTIONS, ...sessions.map((session) => session.subject)]),
  ].sort((a, b) => a.localeCompare(b));
  const alerts = ready ? getSmartAlerts(sessions, goalHours, today) : [];

  function openAddDialog() {
    setEditingSession(null);
    setAddOpen(true);
  }

  function closeSessionDialog() {
    setAddOpen(false);
    setEditingSession(null);
  }

  function saveSession(input: SessionInput) {
    if (editingSession) {
      updateSession(editingSession.id, input);
      toast.success("Study session updated", {
        description: "Your dashboard and alerts are up to date.",
      });
    } else {
      addSession(input);
      toast.success("Study session added", {
        description: `${input.subject} · ${input.minutes} minutes`,
      });
    }
    closeSessionDialog();
  }

  function confirmDelete() {
    if (!deletingSession) return;
    deleteSession(deletingSession.id);
    toast.success("Study session deleted", {
      description: "Totals, chart and alerts have been recalculated.",
    });
    setDeletingSession(null);
  }

  function changeFilters(nextFilters: SessionFilters) {
    void navigate({ search: nextFilters, replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/favicon.svg"
              alt=""
              width={42}
              height={42}
              className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
                StudySprint
              </p>
              <p className="hidden text-[11px] font-medium text-muted-foreground sm:block">
                Smart study planner
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 text-xs font-medium text-muted-foreground md:flex">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
              Saved on this device
            </div>
            <Button
              type="button"
              onClick={openAddDialog}
              disabled={!ready}
              className="h-11 rounded-xl px-3.5 sm:px-5"
            >
              <Plus aria-hidden="true" />
              <span className="sm:hidden">Log session</span>
              <span className="hidden sm:inline">Log study session</span>
            </Button>
          </div>
        </div>
      </header>

      {!ready ? (
        <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
          <div className="h-4 w-40 animate-pulse rounded-full bg-secondary" />
          <div className="mt-5 h-14 max-w-lg animate-pulse rounded-2xl bg-secondary" />
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-40 animate-pulse rounded-2xl border bg-card" />
            ))}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">Opening your study planner…</p>
        </main>
      ) : (
        <main data-testid="planner-ready" className="mx-auto max-w-6xl px-4 pb-6 sm:px-6 lg:px-8">
          {storageMessage ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-alert-warning-border bg-alert-warning px-4 py-3 text-sm"
            >
              {storageMessage}
            </p>
          ) : null}

          <section className="grid gap-6 py-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-primary uppercase">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Your personal study rhythm
              </div>
              <h1 className="mt-3 max-w-2xl text-4xl leading-[1.08] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl">
                Small sessions.{" "}
                <span className="font-display font-medium italic text-primary">Real progress.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                See where your time goes, revisit what feels shaky and make this week’s goal feel
                doable.
              </p>
            </div>
            <div className="flex w-fit items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Today
                </p>
                <p className="mt-0.5 text-sm font-bold">{formatDate(today, "long")}</p>
              </div>
            </div>
          </section>

          <Dashboard
            sessions={sessions}
            goalHours={goalHours}
            today={today}
            alerts={alerts}
            onGoalSave={(hours) => {
              setGoalHours(hours);
              toast.success("Weekly goal updated", {
                description: `Your new target is ${hours} hours.`,
              });
            }}
          />

          <History
            sessions={sessions}
            subjects={subjects}
            filters={filters}
            onFiltersChange={changeFilters}
            onAdd={openAddDialog}
            onEdit={(session) => {
              setAddOpen(false);
              setEditingSession(session);
            }}
            onDelete={setDeletingSession}
          />
        </main>
      )}

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>StudySprint · no account, no cloud, just your browser.</p>
          <p>This week = today + the previous 6 days.</p>
        </div>
      </footer>

      <SessionFormDialog
        open={addOpen || editingSession !== null}
        onOpenChange={(open) => {
          if (!open) closeSessionDialog();
        }}
        onSubmit={saveSession}
        session={editingSession}
        today={today}
        subjects={subjects}
      />

      <AlertDialog
        open={deletingSession !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingSession(null);
        }}
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] rounded-3xl bg-card">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-display text-3xl font-medium">
              Delete this session?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deletingSession
                ? `${deletingSession.subject} · ${formatDate(deletingSession.date, "long")} · ${deletingSession.minutes} minutes. This cannot be undone.`
                : "This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:space-x-0">
            <AlertDialogCancel className="rounded-xl">Keep session</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
