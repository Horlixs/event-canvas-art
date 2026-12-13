import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Compass, Home, ImagePlus, LayoutDashboard, Loader2, MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EventDraft = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  locationType: "in_person" | "online" | "hybrid";
  venueName: string;
  venueAddress: string;
  city: string;
  countryCode: string;
  coverImageUrl: string;
};

const emptyDraft: EventDraft = {
  title: "", slug: "", summary: "", description: "", category: "",
  startsAt: "", endsAt: "", timezone: "Africa/Lagos", locationType: "in_person",
  venueName: "", venueAddress: "", city: "", countryCode: "NG", coverImageUrl: "",
};

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

const toLocalInput = (value: string | null, timeZone: string) => {
  if (!value) return "";
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(value));
  } catch {
    parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(value));
  }
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

const toIso = (value: string, timeZone: string) => {
  if (!value) return null;
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const wallClockUtc = Date.UTC(year, month - 1, day, hour, minute);
  const getOffset = (instant: number) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(instant));
    const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
    return Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second) - instant;
  };
  let instant = wallClockUtc - getOffset(wallClockUtc);
  instant = wallClockUtc - getOffset(instant);
  return new Date(instant).toISOString();
};

const fieldClass = "space-y-2";
const sectionClass = "space-y-5";

export default function OrganizerEventForm() {
  const { eventId } = useParams<{ eventId: string }>();
  const isEditing = !!eventId;
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const organizerQuery = useQuery({
    queryKey: ["organizer", user?.id],
    enabled: !!user && !authLoading,
    queryFn: async () => {
      const { data, error } = await supabase.from("organizers").select("id").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const eventQuery = useQuery({
    queryKey: ["organizer-event", user?.id, eventId],
    enabled: !!user && !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events").select("*")
        .eq("id", eventId!)
        .eq("organizer_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!authLoading && !user) navigate("/signin?return_to=%2Forganizer");
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (organizerQuery.data === null) navigate("/organizer", { replace: true });
  }, [organizerQuery.data, navigate]);

  useEffect(() => {
    const event = eventQuery.data;
    if (!event) return;
    setDraft({
      title: event.title,
      slug: event.slug,
      summary: event.summary || "",
      description: event.description || "",
      category: event.category || "",
      startsAt: toLocalInput(event.starts_at, event.timezone || "Africa/Lagos"),
      endsAt: toLocalInput(event.ends_at, event.timezone || "Africa/Lagos"),
      timezone: event.timezone || "Africa/Lagos",
      locationType: event.location_type as EventDraft["locationType"],
      venueName: event.venue_name || "",
      venueAddress: event.venue_address || "",
      city: event.city || "",
      countryCode: event.country_code?.trim() || "",
      coverImageUrl: event.cover_image_url || "",
    });
    setSlugTouched(true);
  }, [eventQuery.data]);

  const updateField = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  // Progress reflects completion of core sections; the optional cover image never blocks completion.
  const completion = useMemo(() => {
    const sections = [
      { label: "Basics", complete: draft.title.trim().length >= 3 && !!slugify(draft.slug) },
      { label: "Schedule", complete: !!draft.startsAt },
      { label: "Location", complete: draft.locationType === "online" || !!draft.city.trim() || !!draft.venueName.trim() },
    ];
    const completed = sections.filter((section) => section.complete).length;
    return { sections, completed, percent: Math.round((completed / sections.length) * 100) };
  }, [draft.title, draft.slug, draft.startsAt, draft.locationType, draft.city, draft.venueName]);

  const saveEvent = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to continue.");
      const title = draft.title.trim();
      const slug = slugify(draft.slug);
      if (title.length < 3) throw new Error("Event title must be at least 3 characters.");
      if (!slug) throw new Error("Enter a valid event URL slug.");
      if (draft.summary.trim().length > 300) throw new Error("The short summary must be 300 characters or fewer.");
      if (draft.category.trim().length > 80) throw new Error("Category must be 80 characters or fewer.");
      if (draft.startsAt && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(draft.startsAt)) throw new Error("Enter a valid start date.");
      if (draft.endsAt && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(draft.endsAt)) throw new Error("Enter a valid end date.");
      try {
        new Intl.DateTimeFormat("en", { timeZone: draft.timezone.trim() || "Africa/Lagos" }).format(new Date());
      } catch {
        throw new Error("Enter a valid IANA timezone, such as Africa/Lagos.");
      }
      if (draft.startsAt && draft.endsAt && draft.endsAt <= draft.startsAt) {
        throw new Error("The end date must be after the start date.");
      }
      if (draft.coverImageUrl.trim()) {
        try {
          const url = new URL(draft.coverImageUrl.trim());
          if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
        } catch {
          throw new Error("Cover image must be a valid HTTP or HTTPS URL.");
        }
      }

      const payload = {
        slug,
        title,
        summary: draft.summary.trim() || null,
        description: draft.description.trim() || null,
        category: draft.category.trim() || null,
        starts_at: toIso(draft.startsAt, draft.timezone.trim() || "Africa/Lagos"),
        ends_at: toIso(draft.endsAt, draft.timezone.trim() || "Africa/Lagos"),
        timezone: draft.timezone.trim() || "Africa/Lagos",
        location_type: draft.locationType,
        venue_name: draft.venueName.trim() || null,
        venue_address: draft.venueAddress.trim() || null,
        city: draft.city.trim() || null,
        country_code: draft.countryCode.trim().toUpperCase() || null,
        cover_image_url: draft.coverImageUrl.trim() || null,
      };

      if (isEditing) {
        const { data, error } = await supabase
          .from("events")
          .update(payload)
          .eq("id", eventId!)
          .eq("organizer_id", user.id)
          .eq("status", "draft")
          .select("id")
          .maybeSingle();
        if (error) {
          if (error.code === "23505") throw new Error("That event URL is already in use. Choose another slug.");
          throw error;
        }
        if (!data) throw new Error("This event could not be edited. It may no longer be a draft or may not belong to your workspace.");
        return data.id;
      }

      const { data, error } = await supabase
        .from("events")
        .insert({
          ...payload,
          organizer_id: user.id,
          status: "draft",
          visibility: "public",
          published_at: null,
        })
        .select("id")
        .single();
      if (error) {
        if (error.code === "23505") throw new Error("That event URL is already in use. Choose another slug.");
        throw error;
      }
      return data.id;
    },
    onSuccess: async (savedId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["organizer-events", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["organizer-event", user?.id, eventId] }),
      ]);
      toast.success(isEditing ? "Draft event updated." : "Draft event created.");
      navigate(isEditing ? "/organizer" : `/organizer/events/${savedId}/edit`);
    },
    onError: (error: Error) => {
      setFormError(error.message || "We couldn't save this event.");
    },
  });

  const canRenderForm = useMemo(() => !!user && !!organizerQuery.data, [user, organizerQuery.data]);

  if (authLoading || (!!user && (organizerQuery.isLoading || (isEditing && eventQuery.isLoading)))) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  if (!user) return null;

  if (organizerQuery.isError || eventQuery.isError) {
    const message = organizerQuery.error?.message || eventQuery.error?.message || "Please try again.";
    return <main className="min-h-screen bg-background px-5 py-16"><div className="mx-auto max-w-xl rounded-xl border bg-card p-6"><h1 className="font-semibold">Unable to load event details</h1><p className="mt-2 text-sm text-muted-foreground">{message}</p><Button className="mt-4" onClick={() => { organizerQuery.refetch(); eventQuery.refetch(); }}>Try again</Button></div></main>;
  }

  if (!canRenderForm) return null;

  if (isEditing && !eventQuery.data) {
    return <main className="min-h-screen bg-background px-5 py-16"><div className="mx-auto max-w-xl rounded-xl border bg-card p-6"><h1 className="font-semibold">Event not found</h1><p className="mt-2 text-sm text-muted-foreground">This event may have been removed or does not belong to your workspace.</p><Button className="mt-4" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></div></main>;
  }

  if (isEditing && eventQuery.data?.status !== "draft") {
    return <main className="min-h-screen bg-background px-5 py-16"><div className="mx-auto max-w-xl rounded-xl border bg-card p-6"><h1 className="font-semibold">This event is no longer a draft</h1><p className="mt-2 text-sm text-muted-foreground">Only draft events can be edited in this stage.</p><Button className="mt-4" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></div></main>;
  }

  return (
    <main className="min-h-screen bg-muted/20 text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="text-lg font-semibold tracking-tight">Dummmy<span className="text-primary">.</span></Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
            <Link to="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><Home className="h-4 w-4" /> Home</Link>
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><LayoutDashboard className="h-4 w-4" /> Designs</Link>
            <Link to="/explore" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"><Compass className="h-4 w-4" /> Explore</Link>
            <Link to="/create" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">Create design</Link>
          </nav>
          <Link to="/organizer" className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Organiser dashboard</span><span className="sm:hidden">Back</span></Link>
        </div>
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 pb-3 text-xs text-muted-foreground sm:hidden">
          <Link to="/" className="shrink-0 hover:text-foreground">Home</Link>
          <Link to="/dashboard" className="shrink-0 hover:text-foreground">Design dashboard</Link>
          <Link to="/explore" className="shrink-0 hover:text-foreground">Explore</Link>
          <Link to="/create" className="shrink-0 hover:text-foreground">Create design</Link>
          <Link to="/organizer" className="shrink-0 hover:text-foreground">Organiser</Link>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-7">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link><span aria-hidden="true">/</span>
            <Link to="/organizer" className="hover:text-foreground">Organiser</Link><span aria-hidden="true">/</span>
            <span className="text-foreground">{isEditing ? "Edit draft" : "New event"}</span>
          </nav>
          <p className="text-xs font-semibold uppercase tracking-[0.13em] text-primary">Event setup <span className="mx-1.5 text-muted-foreground/60">/</span> Draft</p>
          <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">{isEditing ? "Edit event details" : "Create an event"}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Start with the essentials. You can save your progress at any time and return to finish the details later.</p>
        </div>

        <section aria-label="Event setup progress" className="mb-7 rounded-xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-sm font-semibold">Event details</p><p className="mt-1 text-xs text-muted-foreground">Complete the core sections to build your event draft.</p></div>
            <p className="text-sm font-semibold tabular-nums">{completion.completed} <span className="font-normal text-muted-foreground">of 3 complete</span></p>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Core event details completed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion.percent}>
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: completion.percent + "%" }} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {completion.sections.map((section, index) => <div key={section.label} className="flex min-w-0 items-center gap-2 text-xs">
              <span className={section.complete ? "flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground" : "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-background text-[10px] font-semibold text-muted-foreground"}>{section.complete ? "✓" : index + 1}</span>
              <span className={section.complete ? "font-medium text-foreground" : "text-muted-foreground"}>{section.label}</span>
            </div>)}
          </div>
        </section>
        <nav aria-label="Event form sections" className="sticky top-[68px] z-20 mb-6 -mx-1 flex gap-1 overflow-x-auto rounded-xl border border-border/80 bg-background/95 p-1.5 shadow-sm backdrop-blur-xl">
          <a href="#basic-information" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">1. Basics</a>
          <a href="#date-and-time" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">2. Date &amp; time</a>
          <a href="#event-location" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">3. Location</a>
          <a href="#event-cover" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">4. Cover image</a>
        </nav>

        {formError && <div role="alert" className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{formError}</div>}

        <form onSubmit={(event) => { event.preventDefault(); setFormError(null); saveEvent.mutate(); }} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-7">
          <div className="space-y-5">
            <Card id="basic-information" className="scroll-mt-36 border-border/80 shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4 text-primary" /> Basic information</CardTitle></CardHeader>
              <CardContent className={sectionClass}>
                <div className={fieldClass}><Label htmlFor="event-title">Event title <span className="text-destructive">*</span></Label><Input id="event-title" value={draft.title} onChange={(event) => { const value = event.target.value; updateField("title", value); if (!slugTouched) updateField("slug", slugify(value)); }} maxLength={180} placeholder="e.g. Lagos Creative Summit 2027" required /></div>
                <div className={fieldClass}><Label htmlFor="event-slug">Event URL slug</Label><div className="flex h-10 items-center rounded-md border bg-muted/30 px-3 text-sm"><span className="shrink-0 text-muted-foreground">/e/</span><input id="event-slug" value={draft.slug} onChange={(event) => { setSlugTouched(true); updateField("slug", slugify(event.target.value)); }} maxLength={70} className="min-w-0 flex-1 bg-transparent pl-1 outline-none" required /></div><p className="text-xs text-muted-foreground">Lowercase letters, numbers and hyphens. Must be unique.</p></div>
                <div className={fieldClass}><Label htmlFor="event-summary">Short summary</Label><Textarea id="event-summary" value={draft.summary} onChange={(event) => updateField("summary", event.target.value)} maxLength={300} rows={3} placeholder="A concise introduction to your event." /><p className="text-right text-xs text-muted-foreground">{draft.summary.length}/300</p></div>
                <div className={fieldClass}><Label htmlFor="event-description">Description</Label><Textarea id="event-description" value={draft.description} onChange={(event) => updateField("description", event.target.value)} rows={6} placeholder="Tell people what the event is about, what to expect and who should attend." /></div>
                <div className={fieldClass}><Label htmlFor="event-category">Category</Label><Input id="event-category" value={draft.category} onChange={(event) => updateField("category", event.target.value)} maxLength={80} placeholder="e.g. Technology, Business, Music" /></div>
              </CardContent>
            </Card>

            <Card id="date-and-time" className="scroll-mt-36 border-border/80 shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4 text-primary" /> Date and time</CardTitle></CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className={fieldClass}><Label htmlFor="event-start">Start date and time</Label><Input id="event-start" type="datetime-local" value={draft.startsAt} onChange={(event) => updateField("startsAt", event.target.value)} /></div>
                <div className={fieldClass}><Label htmlFor="event-end">End date and time</Label><Input id="event-end" type="datetime-local" value={draft.endsAt} onChange={(event) => updateField("endsAt", event.target.value)} /></div>
                <div className={fieldClass + " sm:col-span-2"}><Label htmlFor="event-timezone">Timezone</Label><Input id="event-timezone" value={draft.timezone} onChange={(event) => updateField("timezone", event.target.value)} maxLength={100} placeholder="Africa/Lagos" /></div>
              </CardContent>
            </Card>

            <Card id="event-location" className="scroll-mt-36 border-border/80 shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin className="h-4 w-4 text-primary" /> Location</CardTitle></CardHeader>
              <CardContent className={sectionClass}>
                <div className={fieldClass}><Label>Event format</Label><Select value={draft.locationType} onValueChange={(value) => updateField("locationType", value as EventDraft["locationType"])}><SelectTrigger><SelectValue placeholder="Choose event format" /></SelectTrigger><SelectContent><SelectItem value="in_person">In person</SelectItem><SelectItem value="online">Online</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent></Select></div>
                {draft.locationType !== "online" && <><div className={fieldClass}><Label htmlFor="venue-name">Venue name</Label><Input id="venue-name" value={draft.venueName} onChange={(event) => updateField("venueName", event.target.value)} maxLength={180} placeholder="Venue or building name" /></div><div className={fieldClass}><Label htmlFor="venue-address">Street address</Label><Input id="venue-address" value={draft.venueAddress} onChange={(event) => updateField("venueAddress", event.target.value)} maxLength={500} placeholder="Street address" /></div></>}
                <div className="grid gap-4 sm:grid-cols-2"><div className={fieldClass}><Label htmlFor="event-city">City</Label><Input id="event-city" value={draft.city} onChange={(event) => updateField("city", event.target.value)} maxLength={120} placeholder="City" /></div><div className={fieldClass}><Label htmlFor="event-country">Country code</Label><Input id="event-country" value={draft.countryCode} onChange={(event) => updateField("countryCode", event.target.value.toUpperCase().slice(0, 2))} maxLength={2} placeholder="NG" /></div></div>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <Card id="event-cover" className="scroll-mt-36 border-border/80 shadow-sm">
              <CardHeader><CardTitle className="text-base">Cover image</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex aspect-[16/9] items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                  {draft.coverImageUrl ? <img src={draft.coverImageUrl} alt="Event cover preview" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="text-center text-muted-foreground"><ImagePlus className="mx-auto h-6 w-6" /><p className="mt-2 text-xs">Optional image URL</p></div>}
                </div>
                <div className={fieldClass}><Label htmlFor="event-cover-url">Image URL <span className="text-muted-foreground">(optional)</span></Label><Input id="event-cover-url" type="url" value={draft.coverImageUrl} onChange={(event) => updateField("coverImageUrl", event.target.value)} placeholder="https://…" /></div>
                <p className="text-xs leading-5 text-muted-foreground">Use a publicly accessible image URL for now. Direct image uploads will be introduced in a separate step.</p>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-sm">
              <CardContent className="p-5 sm:p-6">
                <p className="text-sm font-semibold">Save your progress</p>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">Your event stays a draft. Saving does not publish it or make it available in public discovery.</p>
                <Button type="submit" className="mt-5 h-11 w-full rounded-lg font-semibold" disabled={saveEvent.isPending}>
                  {saveEvent.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {isEditing ? "Save changes" : "Save draft"}
                </Button>
                <Button type="button" variant="ghost" className="mt-2 h-10 w-full rounded-lg" onClick={() => navigate("/organizer")}>Cancel</Button>
              </CardContent>
            </Card>
          </aside>
        </form>
      </div>
    </main>
  );
}
