import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  OrganizerAppShell,
  OrganizerBreadcrumbs,
  OrganizerCoverPreview,
  OrganizerErrorState,
  OrganizerField,
  OrganizerFormNavigation,
  OrganizerFormProgress,
  OrganizerFormSection,
  OrganizerLoadingState,
  OrganizerPageHeader,
  OrganizerSavePanel,
  OrganizerSurface,
  OrganizerTopBar,
} from "@/components/organizer/OrganizerComponents";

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
    parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value));
  } catch {
    parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value));
  }
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day + "T" + values.hour + ":" + values.minute;
};

const toIso = (value: string, timeZone: string) => {
  if (!value) return null;
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const wallClockUtc = Date.UTC(year, month - 1, day, hour, minute);
  const getOffset = (instant: number) => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(instant));
    const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
    return Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second) - instant;
  };
  let instant = wallClockUtc - getOffset(wallClockUtc);
  instant = wallClockUtc - getOffset(instant);
  return new Date(instant).toISOString();
};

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
      const { data, error } = await supabase.from("events").select("*").eq("id", eventId!).eq("organizer_id", user!.id).maybeSingle();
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
      if (draft.startsAt && draft.endsAt && draft.endsAt <= draft.startsAt) throw new Error("The end date must be after the start date.");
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
        const { data, error } = await supabase.from("events").update(payload).eq("id", eventId!).eq("organizer_id", user.id).eq("status", "draft").select("id").maybeSingle();
        if (error) {
          if (error.code === "23505") throw new Error("That event URL is already in use. Choose another slug.");
          throw error;
        }
        if (!data) throw new Error("This event could not be edited. It may no longer be a draft or may not belong to your workspace.");
        return data.id;
      }

      const { data, error } = await supabase.from("events").insert({
        ...payload,
        organizer_id: user.id,
        status: "draft",
        visibility: "public",
        published_at: null,
      }).select("id").single();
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
      navigate(isEditing ? "/organizer" : "/organizer/events/" + savedId + "/edit");
    },
    onError: (error: Error) => setFormError(error.message || "We couldn't save this event."),
  });

  const canRenderForm = useMemo(() => !!user && !!organizerQuery.data, [user, organizerQuery.data]);

  if (authLoading || (!!user && (organizerQuery.isLoading || (isEditing && eventQuery.isLoading)))) {
    return <OrganizerAppShell auth><OrganizerLoadingState /></OrganizerAppShell>;
  }
  if (!user) return null;

  if (organizerQuery.isError || eventQuery.isError) {
    const message = organizerQuery.error?.message || eventQuery.error?.message || "Please try again.";
    return <OrganizerAppShell><OrganizerErrorState title="Unable to load event details" message={message} onRetry={() => { organizerQuery.refetch(); eventQuery.refetch(); }} /></OrganizerAppShell>;
  }
  if (!canRenderForm) return null;

  if (isEditing && !eventQuery.data) {
    return <OrganizerAppShell><OrganizerSurface className="org-feedback"><h1 className="org-feedback-title">Event not found</h1><p className="org-feedback-copy">This event may have been removed or does not belong to your workspace.</p><Button className="org-action org-action--outline" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></OrganizerSurface></OrganizerAppShell>;
  }
  if (isEditing && eventQuery.data?.status !== "draft") {
    return <OrganizerAppShell><OrganizerSurface className="org-feedback"><h1 className="org-feedback-title">This event is no longer a draft</h1><p className="org-feedback-copy">Only draft events can be edited in this stage.</p><Button className="org-action org-action--outline" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></OrganizerSurface></OrganizerAppShell>;
  }

  return (
    <main className="org-app">
      <OrganizerTopBar back />
      <div className="org-page org-page--narrow">
        <OrganizerBreadcrumbs current={isEditing ? "Edit draft" : "New event"} />
        <OrganizerPageHeader eyebrow="Event setup · Draft" title={isEditing ? "Edit event details" : "Create an event"} description="Start with the essentials. Save a draft at any time and return to finish the details later." />
        <div className="org-section"><OrganizerFormProgress completed={completion.completed} percent={completion.percent} sections={completion.sections} /></div>
        <OrganizerFormNavigation />
        {formError && <div className="org-alert" role="alert">{formError}</div>}
        <form onSubmit={(event) => { event.preventDefault(); setFormError(null); saveEvent.mutate(); }} className="org-form-layout">
          <div className="org-form-main">
            <OrganizerFormSection id="basic-information" title="Basic information" description="The essential details people will use to identify your event." icon={CalendarDays}>
              <OrganizerField label="Event title" htmlFor="event-title" required>
                <Input className="org-control" id="event-title" value={draft.title} onChange={(event) => { const value = event.target.value; updateField("title", value); if (!slugTouched) updateField("slug", slugify(value)); }} maxLength={180} placeholder="e.g. Lagos Creative Summit 2027" required />
              </OrganizerField>
              <OrganizerField label="Event URL" htmlFor="event-slug" hint="Lowercase letters, numbers and hyphens. The URL must be unique.">
                <div className="org-url-control"><span className="org-url-prefix">/e/</span><input id="event-slug" value={draft.slug} onChange={(event) => { setSlugTouched(true); updateField("slug", slugify(event.target.value)); }} maxLength={70} required /></div>
              </OrganizerField>
              <OrganizerField label="Short summary" htmlFor="event-summary" hint={draft.summary.length + "/300 characters"}>
                <Textarea className="org-control" id="event-summary" value={draft.summary} onChange={(event) => updateField("summary", event.target.value)} maxLength={300} rows={3} placeholder="A concise introduction to your event." />
              </OrganizerField>
              <OrganizerField label="Description" htmlFor="event-description" hint="Describe what the event is about, what to expect and who should attend.">
                <Textarea className="org-control" id="event-description" value={draft.description} onChange={(event) => updateField("description", event.target.value)} rows={6} placeholder="Tell people what makes this event worth attending." />
              </OrganizerField>
              <OrganizerField label="Category" htmlFor="event-category" hint="Add a category to help people understand the event.">
                <Input className="org-control" id="event-category" value={draft.category} onChange={(event) => updateField("category", event.target.value)} maxLength={80} placeholder="e.g. Technology, Business, Music" />
              </OrganizerField>
            </OrganizerFormSection>

            <OrganizerFormSection id="date-and-time" title="Date and time" description="Set the event schedule in the timezone where it takes place." icon={CalendarDays}>
              <div className="org-form-grid">
                <OrganizerField label="Start date and time" htmlFor="event-start"><Input className="org-control" id="event-start" type="datetime-local" value={draft.startsAt} onChange={(event) => updateField("startsAt", event.target.value)} /></OrganizerField>
                <OrganizerField label="End date and time" htmlFor="event-end"><Input className="org-control" id="event-end" type="datetime-local" value={draft.endsAt} onChange={(event) => updateField("endsAt", event.target.value)} /></OrganizerField>
                <div className="org-span-2"><OrganizerField label="Timezone" htmlFor="event-timezone" hint="Use an IANA timezone such as Africa/Lagos."><Input className="org-control" id="event-timezone" value={draft.timezone} onChange={(event) => updateField("timezone", event.target.value)} maxLength={100} placeholder="Africa/Lagos" /></OrganizerField></div>
              </div>
            </OrganizerFormSection>

            <OrganizerFormSection id="event-location" title="Location" description="Tell attendees where the event will happen." icon={MapPin}>
              <OrganizerField label="Event format" htmlFor="event-format">
                <Select value={draft.locationType} onValueChange={(value) => updateField("locationType", value as EventDraft["locationType"])}>
                  <SelectTrigger id="event-format" className="org-control"><SelectValue placeholder="Choose event format" /></SelectTrigger>
                  <SelectContent><SelectItem value="in_person">In person</SelectItem><SelectItem value="online">Online</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent>
                </Select>
              </OrganizerField>
              {draft.locationType !== "online" && <>
                <OrganizerField label="Venue name" htmlFor="venue-name"><Input className="org-control" id="venue-name" value={draft.venueName} onChange={(event) => updateField("venueName", event.target.value)} maxLength={180} placeholder="Venue or building name" /></OrganizerField>
                <OrganizerField label="Street address" htmlFor="venue-address"><Input className="org-control" id="venue-address" value={draft.venueAddress} onChange={(event) => updateField("venueAddress", event.target.value)} maxLength={500} placeholder="Street address" /></OrganizerField>
              </>}
              <div className="org-form-grid">
                <OrganizerField label="City" htmlFor="event-city"><Input className="org-control" id="event-city" value={draft.city} onChange={(event) => updateField("city", event.target.value)} maxLength={120} placeholder="City" /></OrganizerField>
                <OrganizerField label="Country code" htmlFor="event-country"><Input className="org-control" id="event-country" value={draft.countryCode} onChange={(event) => updateField("countryCode", event.target.value.toUpperCase().slice(0, 2))} maxLength={2} placeholder="NG" /></OrganizerField>
              </div>
            </OrganizerFormSection>
          </div>

          <aside className="org-form-aside">
            <OrganizerSurface className="org-form-section">
              <div className="org-surface-header"><h2 className="org-surface-title">Cover image</h2><p className="org-surface-description">Optional for this draft. You can add an image later.</p></div>
              <div className="org-surface-body">
                <OrganizerCoverPreview src={draft.coverImageUrl} onError={(event) => { event.currentTarget.style.display = "none"; }} />
                <div className="org-helper-spacer"><OrganizerField label="Image URL" htmlFor="event-cover-url"><Input className="org-control" id="event-cover-url" type="url" value={draft.coverImageUrl} onChange={(event) => updateField("coverImageUrl", event.target.value)} placeholder="https://…" /></OrganizerField></div>
              </div>
            </OrganizerSurface>
            <OrganizerSavePanel editing={isEditing} pending={saveEvent.isPending} onCancel={() => navigate("/organizer")} />
          </aside>
        </form>
      </div>
    </main>
  );
}
