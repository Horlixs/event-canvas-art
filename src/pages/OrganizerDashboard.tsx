import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, CheckCircle2, CirclePlus, Clock3, Compass, Home, LayoutDashboard, Loader2, LogOut, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

type Organizer = {
  id: string;
  display_name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

type OrganizerEvent = {
  id: string;
  title: string;
  slug: string;
  status: string;
  starts_at: string | null;
  updated_at: string;
  location_type: string;
  city: string | null;
};

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

const formatDate = (value: string | null) => {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
};

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  paused: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  cancelled: "bg-destructive/10 text-destructive",
  archived: "bg-muted text-muted-foreground",
};

export default function OrganizerDashboard() {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [displayName, setDisplayName] = useState(
    String(user?.user_metadata?.full_name || "").trim()
  );
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  useEffect(() => {
    if (!user) return;
    const suggestedName = String(user.user_metadata?.full_name || user.email?.split("@")[0] || "").trim();
    setDisplayName((current) => current || suggestedName);
    setWorkspaceSlug((current) => current || slugify(suggestedName || "organizer"));
  }, [user]);

  const organizerQuery = useQuery({
    queryKey: ["organizer", user?.id],
    enabled: !!user && !authLoading,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organizers")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data as Organizer | null;
    },
  });

  const eventsQuery = useQuery({
    queryKey: ["organizer-events", user?.id],
    enabled: !!user && !!organizerQuery.data,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("id,title,slug,status,starts_at,updated_at,location_type,city")
        .eq("organizer_id", user!.id)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as OrganizerEvent[];
    },
  });

  const createWorkspace = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to create an organiser workspace.");
      const cleanName = displayName.trim();
      const cleanSlug = slugify(workspaceSlug);
      if (cleanName.length < 2) throw new Error("Enter an organiser or organisation name.");
      if (!cleanSlug) throw new Error("Choose a valid public workspace URL.");

      const { error } = await supabase.from("organizers").insert({
        id: user.id,
        display_name: cleanName,
        slug: cleanSlug,
      });

      if (error) {
        // A repeated submission may race with an earlier successful insert.
        if (error.code === "23505") {
          const { data: existing, error: lookupError } = await supabase
            .from("organizers").select("*").eq("id", user.id).maybeSingle();
          if (lookupError) throw lookupError;
          if (existing) return existing as Organizer;
          throw new Error("That workspace URL is already in use. Choose another one.");
        }
        throw error;
      }

      const { data, error: lookupError } = await supabase
        .from("organizers").select("*").eq("id", user.id).single();
      if (lookupError) throw lookupError;
      return data as Organizer;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["organizer", user?.id] });
      toast.success("Your organiser workspace is ready.");
    },
    onError: (error: Error) => toast.error(error.message || "Could not create your workspace."),
  });

  const events = eventsQuery.data ?? [];
  const stats = useMemo(() => ({
    total: events.length,
    drafts: events.filter((event) => event.status === "draft").length,
    published: events.filter((event) => event.status === "published").length,
  }), [events]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (authLoading || (!!user && organizerQuery.isLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center px-5">
        <Card className="w-full max-w-md">
          <CardContent className="p-7 text-center">
            <h1 className="text-xl font-semibold">Sign in to manage events</h1>
            <p className="mt-2 text-sm text-muted-foreground">Your organiser workspace is connected to your Dummmy account.</p>
            <Button className="mt-5 w-full" onClick={() => navigate("/signin?return_to=%2Forganizer")}>Continue to sign in</Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (organizerQuery.isError) {
    return (
      <main className="min-h-screen bg-background px-5 py-16">
        <div className="mx-auto max-w-xl rounded-xl border bg-card p-6">
          <h1 className="text-lg font-semibold">We couldn't load your workspace</h1>
          <p className="mt-2 text-sm text-muted-foreground">{organizerQuery.error.message}</p>
          <Button className="mt-5" onClick={() => organizerQuery.refetch()}>Try again</Button>
        </div>
      </main>
    );
  }

  if (!organizerQuery.data) {
    return (
      <main className="min-h-screen bg-muted/20 text-foreground">
        <header className="border-b bg-background">
          <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
            <Link to="/" className="text-lg font-semibold tracking-tight">Dummmy<span className="text-primary">.</span></Link>
            <nav aria-label="Main navigation" className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
              <Link to="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><Home className="h-4 w-4" /> Home</Link>
              <Link to="/dashboard" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><LayoutDashboard className="h-4 w-4" /> Designs</Link>
              <Link to="/explore" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><Compass className="h-4 w-4" /> Explore</Link>
              <Link to="/create" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><Plus className="h-4 w-4" /> Create design</Link>
            </nav>
            <Button variant="ghost" size="sm" onClick={handleSignOut}><LogOut className="mr-2 h-4 w-4" /> Sign out</Button>
          </div>
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 pb-3 text-xs text-muted-foreground sm:hidden">
            <Link to="/" className="shrink-0 hover:text-foreground">Home</Link>
            <Link to="/dashboard" className="shrink-0 hover:text-foreground">Design dashboard</Link>
            <Link to="/explore" className="shrink-0 hover:text-foreground">Explore</Link>
            <Link to="/create" className="shrink-0 hover:text-foreground">Create design</Link>
          </nav>
        </header>
        <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-20">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Your event workspace starts here
            </div>
            <h1 className="max-w-lg text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-[42px]">Your events, organised in one place.</h1>
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-muted-foreground">
              Set up your organiser profile to create and manage events. You can complete the event details now and publish when you're ready in a later step.
            </p>
            <div className="mt-9 space-y-4 border-t pt-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-primary" /> One workspace connected to your account</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-primary" /> Draft events saved as you build</div>
              <div className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-primary" /> Your existing designs and DP tools stay right where they are</div>
            </div>
          </div>
          <Card className="overflow-hidden border-border/80 bg-card shadow-[0_16px_48px_-28px_rgba(15,23,42,0.28)]">
            <div className="border-b bg-muted/20 px-6 py-5 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Get started</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">Set up your workspace</h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Create the organiser identity you'll use to manage your events.</p>
            </div>
            <CardContent className="p-6 sm:p-8">
              <form className="space-y-6" onSubmit={(event) => { event.preventDefault(); createWorkspace.mutate(); }}>
                <div className="space-y-2.5">
                  <Label htmlFor="organizer-name" className="text-[13px] font-medium">Organiser or organisation name</Label>
                  <Input id="organizer-name" value={displayName} onChange={(event) => {
                    const value = event.target.value;
                    setDisplayName(value);
                    if (!slugTouched) setWorkspaceSlug(slugify(value));
                  }} placeholder="e.g. The Creative Collective" maxLength={100} required />
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="organizer-slug" className="text-[13px] font-medium">Public workspace URL</Label>
                  <div className="flex h-11 items-center rounded-lg border bg-muted/30 px-3 text-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                    <span className="shrink-0 text-muted-foreground">slug /</span>
                    <input id="organizer-slug" value={workspaceSlug} onChange={(event) => {
                      setSlugTouched(true);
                      setWorkspaceSlug(slugify(event.target.value));
                    }} className="min-w-0 flex-1 bg-transparent pl-1 outline-none" maxLength={70} required />
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground">This becomes your public organiser address. Use lowercase letters, numbers and hyphens.</p>
                </div>
                <Button type="submit" className="h-11 w-full rounded-lg text-sm font-semibold" disabled={createWorkspace.isPending}>
                  {createWorkspace.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  Create workspace
                </Button>
              </form>
              <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">You can update event details later. Workspace creation does not publish anything.</p>
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/20 text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-lg font-semibold tracking-tight">Dummmy<span className="text-primary">.</span></Link>
            <span className="hidden text-muted-foreground sm:inline">/</span>
            <span className="hidden text-sm font-medium sm:inline">Organiser</span>
          </div>
          <nav aria-label="Main navigation" className="hidden items-center gap-4 text-sm text-muted-foreground md:flex">
            <Link to="/" className="transition-colors hover:text-foreground">Home</Link>
            <Link to="/dashboard" className="transition-colors hover:text-foreground">Designs</Link>
            <Link to="/explore" className="transition-colors hover:text-foreground">Explore</Link>
            <Link to="/create" className="transition-colors hover:text-foreground">Create design</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out"><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 pb-3 text-xs text-muted-foreground md:hidden">
          <Link to="/" className="shrink-0 hover:text-foreground">Home</Link>
          <Link to="/dashboard" className="shrink-0 hover:text-foreground">Design dashboard</Link>
          <Link to="/explore" className="shrink-0 hover:text-foreground">Explore</Link>
            <Link to="/create" className="shrink-0 hover:text-foreground">Create design</Link>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-11">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="transition-colors hover:text-foreground">Home</Link><span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Organiser workspace</span>
        </nav>
        <div className="flex flex-col gap-6 border-b pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Organiser workspace</p>
            <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">{organizerQuery.data.display_name}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">A clear view of your event activity and the work in progress.</p>
          </div>
          <Button className="h-11 rounded-lg px-5" asChild><Link to="/organizer/events/new"><Plus className="h-4 w-4" /> Create event</Link></Button>
        </div>

        <section aria-label="Event overview" className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total events", value: stats.total, icon: CalendarDays },
            { label: "Drafts", value: stats.drafts, icon: Clock3 },
            { label: "Published", value: stats.published, icon: CheckCircle2 },
          ].map((item) => (
            <Card key={item.label} className="border-border/80 bg-card shadow-none">
              <CardContent className="flex min-h-[112px] items-center justify-between p-5 sm:p-6">
                <div><p className="text-[13px] font-medium text-muted-foreground">{item.label}</p><p className="mt-3 text-[30px] font-semibold leading-none tracking-tight tabular-nums">{item.value}</p></div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground"><item.icon className="h-[18px] w-[18px]" /></div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mt-11">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-lg font-semibold tracking-tight">Your events</h2><p className="mt-1.5 text-[13px] text-muted-foreground">Review and continue working on your event drafts.</p></div>
            <Button variant="outline" size="sm" className="h-9 rounded-lg" asChild><Link to="/organizer/events/new"><CirclePlus className="h-4 w-4" /> New event</Link></Button>
          </div>

          {eventsQuery.isLoading ? (
            <div className="flex items-center justify-center rounded-xl border py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : eventsQuery.isError ? (
            <div className="rounded-xl border p-6"><p className="font-medium">Events couldn't be loaded.</p><p className="mt-1 text-sm text-muted-foreground">{eventsQuery.error.message}</p><Button className="mt-4" variant="outline" size="sm" onClick={() => eventsQuery.refetch()}>Try again</Button></div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border bg-muted/50"><CalendarDays className="h-5 w-5 text-muted-foreground" /></div>
              <h3 className="mt-4 font-semibold">Your first event starts here</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Create a draft with the essential details. You can refine it before publishing.</p>
              <Button className="mt-5" asChild><Link to="/organizer/events/new"><Plus className="h-4 w-4" /> Create your first event</Link></Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm">
              <div className="hidden grid-cols-[minmax(0,1fr)_130px_170px_150px] gap-5 border-b bg-muted/40 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:grid">
                <span>Event</span><span>Status</span><span>Date</span><span className="text-right">Updated</span>
              </div>
              <div className="divide-y">
                {events.map((event) => {
                  const eventContent = (
                    <>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold tracking-tight">{event.title}</p>
                        <p className="mt-1.5 text-xs text-muted-foreground">{event.city || (event.location_type === "online" ? "Online event" : "Location to be added")}</p>
                      </div>
                      <div><span className={`inline-flex rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyles[event.status] || statusStyles.draft}`}>{event.status}</span></div>
                      <p className="text-[13px] text-muted-foreground">{formatDate(event.starts_at)}</p>
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <p className="text-[12px] text-muted-foreground">{new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(event.updated_at))}</p>
                        {event.status === "draft" ? <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">Continue editing <ArrowRight className="h-3.5 w-3.5" /></span> : <span className="text-[11px] text-muted-foreground">Editing is currently available for drafts only</span>}
                      </div>
                    </>
                  );
                  const className = "grid gap-3 px-5 py-5 transition-colors sm:grid-cols-[minmax(0,1fr)_130px_170px_150px] sm:items-center sm:gap-5 sm:px-6";
                  return event.status === "draft" ? (
                    <Link key={event.id} to={`/organizer/events/${event.id}/edit`} aria-label={`Continue editing ${event.title}`} className={`${className} transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary`}>
                      {eventContent}
                    </Link>
                  ) : (
                    <div key={event.id} className={`${className} bg-muted/10`}>
                      {eventContent}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
