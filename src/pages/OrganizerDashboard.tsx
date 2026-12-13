import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock3, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  OrganizerAppShell,
  OrganizerBreadcrumbs,
  OrganizerEmptyState,
  OrganizerErrorState,
  OrganizerEventRow,
  OrganizerLoadingState,
  OrganizerMetric,
  OrganizerPageHeader,
  OrganizerSectionHeader,
  OrganizerSurface,
  OrganizerTopBar,
  OrganizerWorkspacePanel,
  OrganizerField,
} from "@/components/organizer/OrganizerComponents";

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

const formatUpdated = (value: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value));

const formatDate = (value: string | null) => {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
};

export default function OrganizerDashboard() {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [displayName, setDisplayName] = useState(String(user?.user_metadata?.full_name || "").trim());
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
      const { data, error } = await supabase.from("organizers").select("*").eq("id", user!.id).maybeSingle();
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

      const { error } = await supabase.from("organizers").insert({ id: user.id, display_name: cleanName, slug: cleanSlug });
      if (error) {
        if (error.code === "23505") {
          const { data: existing, error: lookupError } = await supabase.from("organizers").select("*").eq("id", user.id).maybeSingle();
          if (lookupError) throw lookupError;
          if (existing) return existing as Organizer;
          throw new Error("That workspace URL is already in use. Choose another one.");
        }
        throw error;
      }
      const { data, error: lookupError } = await supabase.from("organizers").select("*").eq("id", user.id).single();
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
    return <OrganizerAppShell auth><OrganizerLoadingState /></OrganizerAppShell>;
  }

  if (!user) {
    return <OrganizerAppShell auth><OrganizerSurface className="org-auth-card"><h1 className="org-auth-title">Sign in to manage events</h1><p className="org-auth-copy">Your organiser workspace is connected to your Dummmy account.</p><Button className="org-action org-action--primary org-action--block" onClick={() => navigate("/signin?return_to=%2Forganizer")}>Continue to sign in</Button></OrganizerSurface></OrganizerAppShell>;
  }

  if (organizerQuery.isError) {
    return <OrganizerAppShell><OrganizerErrorState title="We couldn't load your workspace" message={organizerQuery.error.message} onRetry={() => organizerQuery.refetch()} /></OrganizerAppShell>;
  }

  if (!organizerQuery.data) {
    return (
      <main className="org-app">
        <OrganizerTopBar onSignOut={handleSignOut} />
        <section className="org-page org-onboarding">
          <div className="org-onboarding-copy">
            <p className="org-eyebrow">Organiser workspace</p>
            <h1 className="org-onboarding-title">Bring your events together in one place.</h1>
            <p className="org-onboarding-description">Set up your organiser profile to create and manage events. Your first event will be saved as a draft while you prepare its details.</p>
            <ul className="org-check-list">
              <li><CheckCircle2 /> One workspace connected to your account</li>
              <li><CheckCircle2 /> Draft events saved as you build</li>
              <li><CheckCircle2 /> Your existing designs and DP tools stay right where they are</li>
            </ul>
          </div>
          <OrganizerWorkspacePanel>
            <form className="org-form-stack" onSubmit={(event) => { event.preventDefault(); createWorkspace.mutate(); }}>
              <OrganizerField label="Organiser or organisation name" htmlFor="organizer-name" required>
                <input className="org-control" id="organizer-name" value={displayName} onChange={(event) => {
                  const value = event.target.value;
                  setDisplayName(value);
                  if (!slugTouched) setWorkspaceSlug(slugify(value));
                }} placeholder="e.g. The Creative Collective" maxLength={100} required />
              </OrganizerField>
              <OrganizerField label="Public workspace URL" htmlFor="organizer-slug" hint="Use lowercase letters, numbers and hyphens. This address identifies your organiser workspace.">
                <div className="org-url-control"><span className="org-url-prefix">dummmy.com/o/</span><input id="organizer-slug" value={workspaceSlug} onChange={(event) => { setSlugTouched(true); setWorkspaceSlug(slugify(event.target.value)); }} maxLength={70} required /></div>
              </OrganizerField>
              <Button type="submit" disabled={createWorkspace.isPending} className="org-action org-action--primary org-action--block">{createWorkspace.isPending ? <Loader2 className="org-icon animate-spin" /> : null}Create workspace</Button>
            </form>
            <p className="org-field-hint org-helper-spacer">Workspace creation does not publish an event. You can update event details later.</p>
          </OrganizerWorkspacePanel>
        </section>
      </main>
    );
  }

  return (
    <main className="org-app">
      <OrganizerTopBar onSignOut={handleSignOut} />
      <div className="org-page">
        <OrganizerBreadcrumbs current="Workspace" />
        <OrganizerPageHeader
          eyebrow="Organiser workspace"
          title={organizerQuery.data.display_name}
          description="Manage your events and pick up where you left off."
          action={<Button className="org-action org-action--primary" asChild><Link to="/organizer/events/new"><Plus className="org-icon" />Create event</Link></Button>}
        />
        <section className="org-section" aria-label="Event overview">
          <div className="org-metric-grid">
            <OrganizerMetric label="Total events" value={stats.total} icon={CalendarDays} />
            <OrganizerMetric label="Drafts" value={stats.drafts} icon={Clock3} />
            <OrganizerMetric label="Published" value={stats.published} icon={CheckCircle2} />
          </div>
        </section>
        <section className="org-section">
          <OrganizerSectionHeader title="Your events" description="Review your event details and continue editing drafts." action={<Button variant="outline" className="org-action org-action--outline" asChild><Link to="/organizer/events/new"><Plus className="org-icon" />New event</Link></Button>} />
          {eventsQuery.isLoading ? <OrganizerLoadingState /> :
            eventsQuery.isError ? <OrganizerErrorState title="Events couldn't be loaded" message={eventsQuery.error.message} onRetry={() => eventsQuery.refetch()} /> :
            events.length === 0 ? <OrganizerEmptyState title="Your first event starts here" description="Create a draft with the essential details. You can refine it before publishing." action={<Button className="org-action org-action--primary" asChild><Link to="/organizer/events/new"><Plus className="org-icon" />Create your first event</Link></Button>} /> :
            <OrganizerSurface flat>
              <div className="org-event-head"><span>Event</span><span>Status</span><span>Date</span><span className="org-event-head-end">Updated / action</span></div>
              {events.map((event) => <OrganizerEventRow key={event.id} event={event} formatDate={formatDate} formatUpdated={formatUpdated} onEdit={"/organizer/events/" + event.id + "/edit"} />)}
            </OrganizerSurface>
          }
        </section>
      </div>
    </main>
  );
}
