import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Copy, ImagePlus, MapPin, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TablesUpdate } from "@/integrations/supabase/types";
import {
  OrganizerAppShell,
  OrganizerBreadcrumbs,
  OrganizerCoverPreview,
  OrganizerErrorState,
  OrganizerField,
  OrganizerFormProgress,
  OrganizerFormSection,
  OrganizerLoadingState,
  OrganizerPageHeader,
  OrganizerSurface,
  OrganizerTopBar,
} from "@/components/organizer/OrganizerComponents";

type StepId = "basics" | "schedule" | "location" | "cover";
type EventDraft = {
  title: string;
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

const steps: { id: StepId; label: string; title: string; description: string }[] = [
  { id: "basics", label: "Basics", title: "Basic information", description: "Give your event a name and tell people what it is about." },
  { id: "schedule", label: "Date & time", title: "Date and time", description: "Set the schedule in the timezone where your event takes place." },
  { id: "location", label: "Location", title: "Event location", description: "Tell attendees where the event will happen." },
  { id: "cover", label: "Cover image", title: "Event cover image", description: "Add a strong visual for your event. This step is optional." },
];

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const maxImageBytes = 5 * 1024 * 1024;

const emptyDraft: EventDraft = {
  title: "", summary: "", description: "", category: "",
  startsAt: "", endsAt: "", timezone: "Africa/Lagos", locationType: "in_person",
  venueName: "", venueAddress: "", city: "", countryCode: "NG", coverImageUrl: "",
};

const generateEventSlug = () => {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let slug = "";
  for (let index = 0; index < 8; index += 1) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
};

const sanitizeCustomSlug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);

const isStepId = (value: string | null): value is StepId =>
  value === "basics" || value === "schedule" || value === "location" || value === "cover";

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
  const [searchParams, setSearchParams] = useSearchParams();
  const activeStep: StepId = eventId && isStepId(searchParams.get("step")) ? searchParams.get("step")! : "basics";
  const activeStepIndex = steps.findIndex((step) => step.id === activeStep);
  const activeStepDetails = steps[activeStepIndex];
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [customSlugInput, setCustomSlugInput] = useState("");
  const [showCustomSlugEditor, setShowCustomSlugEditor] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setCustomSlugInput(event.custom_slug || "");
    setSelectedCoverFile(null);
  }, [eventQuery.data]);

  const [localCoverPreview, setLocalCoverPreview] = useState("");
  useEffect(() => {
    if (!selectedCoverFile) {
      setLocalCoverPreview("");
      return;
    }
    const objectUrl = URL.createObjectURL(selectedCoverFile);
    setLocalCoverPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedCoverFile]);

  const updateField = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const setStep = (step: StepId) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (step === "basics") next.delete("step");
      else next.set("step", step);
      return next;
    }, { replace: true });
    setFormError(null);
  };

  const completionSections = useMemo(() => [
    { id: "basics", label: "Basics", complete: draft.title.trim().length >= 3 },
    { id: "schedule", label: "Date & time", complete: !!draft.startsAt && (!draft.endsAt || draft.endsAt > draft.startsAt) },
    { id: "location", label: "Location", complete: draft.locationType === "online" || !!draft.venueName.trim() || !!draft.city.trim() },
    { id: "cover", label: "Cover image", complete: !!draft.coverImageUrl || !!selectedCoverFile },
  ], [draft, selectedCoverFile]);

  const validateStep = (step: StepId) => {
    if (step === "basics") {
      if (draft.title.trim().length < 3) return "Event title must be at least 3 characters.";
      if (draft.title.trim().length > 180) return "Event title must be 180 characters or fewer.";
      if (draft.summary.trim().length > 300) return "The short summary must be 300 characters or fewer.";
      if (draft.category.trim().length > 80) return "Category must be 80 characters or fewer.";
    }
    if (step === "schedule") {
      if (draft.startsAt && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(draft.startsAt)) return "Enter a valid start date.";
      if (draft.endsAt && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(draft.endsAt)) return "Enter a valid end date.";
      try {
        new Intl.DateTimeFormat("en", { timeZone: draft.timezone.trim() || "Africa/Lagos" }).format(new Date());
      } catch {
        return "Enter a valid IANA timezone, such as Africa/Lagos.";
      }
      if (draft.startsAt && draft.endsAt && draft.endsAt <= draft.startsAt) return "The end date must be after the start date.";
    }
    if (step === "location") {
      if (draft.venueName.trim().length > 180) return "Venue name must be 180 characters or fewer.";
      if (draft.venueAddress.trim().length > 500) return "Street address must be 500 characters or fewer.";
      if (draft.city.trim().length > 120) return "City must be 120 characters or fewer.";
      if (draft.countryCode.trim() && !/^[A-Za-z]{2}$/.test(draft.countryCode.trim())) return "Use a two-letter country code, such as NG.";
    }
    if (step === "cover" && selectedCoverFile) {
      if (!allowedImageTypes.includes(selectedCoverFile.type)) return "Choose a JPG, PNG, WebP or AVIF image.";
      if (selectedCoverFile.size > maxImageBytes) return "The cover image must be 5 MB or smaller.";
    }
    return null;
  };

  const persistStep = async (step: StepId): Promise<string> => {
    if (!user) throw new Error("Please sign in to continue.");
    const validationError = validateStep(step);
    if (validationError) throw new Error(validationError);

    let payload: TablesUpdate<"events"> = {};
    if (step === "basics") {
      payload = {
        title: draft.title.trim(),
        summary: draft.summary.trim() || null,
        description: draft.description.trim() || null,
        category: draft.category.trim() || null,
      };
    } else if (step === "schedule") {
      const timezone = draft.timezone.trim() || "Africa/Lagos";
      payload = {
        starts_at: toIso(draft.startsAt, timezone),
        ends_at: toIso(draft.endsAt, timezone),
        timezone,
      };
    } else if (step === "location") {
      payload = {
        location_type: draft.locationType,
        venue_name: draft.venueName.trim() || null,
        venue_address: draft.venueAddress.trim() || null,
        city: draft.city.trim() || null,
        country_code: draft.countryCode.trim().toUpperCase() || null,
      };
    }

    const existingId = eventId;
    if (!existingId && step !== "basics") throw new Error("Save the event basics before continuing.");

    let savedId = existingId;
    if (!existingId) {
      let inserted: { id: string } | null = null;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const { data, error } = await supabase.from("events").insert({
          slug: generateEventSlug(),
          organizer_id: user.id,
          title: draft.title.trim(),
          summary: draft.summary.trim() || null,
          description: draft.description.trim() || null,
          category: draft.category.trim() || null,
          status: "draft",
          visibility: "public",
          published_at: null,
        }).select("id").single();
        if (!error && data) {
          inserted = data;
          break;
        }
        if (error?.code !== "23505" || attempt === 4) {
          if (error?.code === "23505") throw new Error("We couldn't reserve an event URL. Please try again.");
          throw error || new Error("We couldn't create the event draft.");
        }
      }
      if (!inserted) throw new Error("We couldn't create the event draft. Please try again.");
      savedId = inserted.id;
    }

    if (!savedId) throw new Error("The event draft could not be identified.");

    let removeExistingCover = false;
    if (step === "cover") {
      setIsUploadingCover(!!selectedCoverFile);
      try {
        let coverImageUrl = draft.coverImageUrl || null;
        const storagePath = user.id + "/" + savedId + "/cover";
        if (selectedCoverFile) {
          const { error: uploadError } = await supabase.storage.from("event-covers").upload(storagePath, selectedCoverFile, {
            cacheControl: "3600",
            upsert: true,
            contentType: selectedCoverFile.type,
          });
          if (uploadError) throw new Error(uploadError.message || "The cover image could not be uploaded.");
          coverImageUrl = supabase.storage.from("event-covers").getPublicUrl(storagePath).data.publicUrl;
        } else if (!draft.coverImageUrl) {
          removeExistingCover = true;
        }
        payload = { cover_image_url: coverImageUrl };
      } finally {
        setIsUploadingCover(false);
      }
    }

    if (existingId || step === "cover") {
      const { data, error } = await supabase.from("events")
        .update(payload)
        .eq("id", savedId)
        .eq("organizer_id", user.id)
        .eq("status", "draft")
        .select("id")
        .maybeSingle();
      if (error) {
        if (error.code === "23505") throw new Error("That event URL is already in use.");
        throw error;
      }
      if (!data) throw new Error("This event could not be saved. It may no longer be a draft or may not belong to your workspace.");
    }

    if (removeExistingCover) {
      const storagePath = user.id + "/" + savedId + "/cover";
      await supabase.storage.from("event-covers").remove([storagePath]);
    }

    if (step === "cover") {
      setDraft((current) => ({ ...current, coverImageUrl: payload.cover_image_url || "" }));
      setSelectedCoverFile(null);
    }
    return savedId;
  };

  const saveCustomSlug = async () => {
    if (!eventId || !user) return;
    const customSlug = sanitizeCustomSlug(customSlugInput);
    if (customSlug.length < 3) {
      setFormError("A custom URL must contain at least 3 characters.");
      return;
    }
    setIsSaving(true);
    setFormError(null);
    try {
      const { data, error } = await supabase.from("events")
        .update({ custom_slug: customSlug })
        .eq("id", eventId)
        .eq("organizer_id", user.id)
        .eq("status", "draft")
        .select("id")
        .maybeSingle();
      if (error) {
        if (error.code === "23505") throw new Error("That custom URL is already in use. Try another.");
        throw error;
      }
      if (!data) throw new Error("The custom URL could not be saved for this event.");
      await queryClient.invalidateQueries({ queryKey: ["organizer-event", user.id, eventId] });
      setShowCustomSlugEditor(false);
      toast.success("Custom event URL saved.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The custom URL could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const moveToStep = async (target: StepId) => {
    if (target === activeStep || isSaving) return;
    setIsSaving(true);
    setFormError(null);
    try {
      const savedId = await persistStep(activeStep);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["organizer-events", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["organizer-event", user?.id, savedId] }),
      ]);
      if (!eventId) navigate("/organizer/events/" + savedId + "/edit?step=" + target, { replace: true });
      else setStep(target);
    } catch (error) {
      const message = error instanceof Error ? error.message : "We couldn't save this step.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = async () => {
    if (isSaving) return;
    if (activeStepIndex === 0) {
      navigate("/organizer");
      return;
    }
    await moveToStep(steps[activeStepIndex - 1].id);
  };

  const handleContinue = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setFormError(null);
    try {
      const savedId = await persistStep(activeStep);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["organizer-events", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["organizer-event", user?.id, savedId] }),
      ]);
      if (activeStepIndex === steps.length - 1) {
        toast.success("Your event draft has been saved.");
        navigate("/organizer");
      } else {
        const nextStep = steps[activeStepIndex + 1].id;
        if (!eventId) navigate("/organizer/events/" + savedId + "/edit?step=" + nextStep, { replace: true });
        else setStep(nextStep);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "We couldn't save this step.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyUrl = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(window.location.origin + "/event/" + slug);
      toast.success("Event URL copied.");
    } catch {
      toast.error("We couldn't copy the URL. Please copy it from the preview.");
    }
  };

  const handleFileSelection = (file?: File) => {
    if (!file) return;
    if (!allowedImageTypes.includes(file.type)) {
      setFormError("Choose a JPG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > maxImageBytes) {
      setFormError("The cover image must be 5 MB or smaller.");
      return;
    }
    setFormError(null);
    setSelectedCoverFile(file);
  };

  const canRenderForm = !!user && !!organizerQuery.data;
  const currentEvent = eventQuery.data;
  const primarySlug = currentEvent?.slug || "";
  const savedCustomSlug = currentEvent?.custom_slug || null;
  const previewCover = localCoverPreview || draft.coverImageUrl;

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
    return <OrganizerAppShell><OrganizerSurface className="org-feedback"><h1 className="org-feedback-title">Event not found</h1><p className="org-feedback-copy">This event may have been removed or does not belong to your workspace.</p><Button type="button" className="org-action org-action--outline" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></OrganizerSurface></OrganizerAppShell>;
  }
  if (isEditing && eventQuery.data?.status !== "draft") {
    return <OrganizerAppShell><OrganizerSurface className="org-feedback"><h1 className="org-feedback-title">This event is no longer a draft</h1><p className="org-feedback-copy">Only draft events can be edited in this stage.</p><Button type="button" className="org-action org-action--outline" asChild><Link to="/organizer">Back to organiser dashboard</Link></Button></OrganizerSurface></OrganizerAppShell>;
  }

  return (
    <main className="org-app">
      <OrganizerTopBar back />
      <div className="org-page org-page--wizard">
        <OrganizerBreadcrumbs current={isEditing ? "Edit draft" : "New event"} />
        <OrganizerPageHeader
          eyebrow={"Event setup · Step " + (activeStepIndex + 1) + " of " + steps.length}
          title={isEditing ? "Edit your event" : "Create an event"}
          description="Work through one section at a time. Each step is saved as a draft before you continue."
        />
        <div className="org-progress-section">
          <OrganizerFormProgress sections={completionSections} activeStep={activeStep} onSelect={(step) => { if (isStepId(step)) void moveToStep(step); }} />
        </div>

        {formError && <div className="org-alert" role="alert">{formError}</div>}

        <form className="org-wizard-content" onSubmit={(event) => { event.preventDefault(); void handleContinue(); }}>
          {activeStep === "basics" && (
            <OrganizerFormSection id="basic-information" title={activeStepDetails.title} description={activeStepDetails.description} icon={CalendarDays}>
              <OrganizerField label="Event title" htmlFor="event-title" required>
                <Input className="org-control" id="event-title" value={draft.title} onChange={(event) => updateField("title", event.target.value)} maxLength={180} placeholder="e.g. Lagos Creative Summit 2027" required />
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

              {primarySlug && (
                <div className="org-event-link-panel">
                  <div className="org-event-link-heading">
                    <div><h3 className="org-save-title">Your event URL</h3><p className="org-save-copy">Generated automatically, just like your DP link.</p></div>
                  </div>
                  <div className="org-event-link-row">
                    <div className="org-event-link-copy"><span className="org-field-label">Original link</span><code className="org-event-url">/event/{primarySlug}</code></div>
                    <Button type="button" variant="outline" className="org-action org-action--outline" onClick={() => void handleCopyUrl(primarySlug)}><Copy className="org-icon" />Copy</Button>
                  </div>
                  {savedCustomSlug && (
                    <div className="org-event-link-row">
                      <div className="org-event-link-copy"><span className="org-field-label">Custom link</span><code className="org-event-url">/event/{savedCustomSlug}</code></div>
                      <Button type="button" variant="outline" className="org-action org-action--outline" onClick={() => void handleCopyUrl(savedCustomSlug)}><Copy className="org-icon" />Copy</Button>
                    </div>
                  )}
                  {!showCustomSlugEditor ? (
                    <Button type="button" variant="ghost" className="org-action org-action--ghost org-custom-link-toggle" onClick={() => { setCustomSlugInput(savedCustomSlug || ""); setShowCustomSlugEditor(true); }}>
                      {savedCustomSlug ? "Edit custom URL" : "Create a custom URL"}
                    </Button>
                  ) : (
                    <div className="org-custom-url-editor">
                      <OrganizerField label="Custom URL" htmlFor="event-custom-url" hint={customSlugInput.length < 3 ? "Minimum 3 characters." : customSlugInput.length + "/30 characters"}>
                        <div className="org-url-control"><span className="org-url-prefix">/event/</span><input id="event-custom-url" value={customSlugInput} onChange={(event) => setCustomSlugInput(sanitizeCustomSlug(event.target.value))} maxLength={30} placeholder="my-event" /></div>
                      </OrganizerField>
                      <div className="org-custom-url-actions">
                        <Button type="button" variant="ghost" className="org-action org-action--ghost" onClick={() => { setShowCustomSlugEditor(false); setCustomSlugInput(savedCustomSlug || ""); }}>Cancel</Button>
                        <Button type="button" className="org-action org-action--primary" disabled={isSaving || customSlugInput.length < 3 || customSlugInput === savedCustomSlug} onClick={() => void saveCustomSlug()}>{isSaving ? "Saving…" : savedCustomSlug ? "Update URL" : "Save URL"}</Button>
                      </div>
                    </div>
                  )}
                  <p className="org-event-link-note">{savedCustomSlug ? "Both URLs are retained. They will resolve publicly once event publishing and public event pages are enabled." : "Your original link stays reserved. You can add a custom link at any time."}</p>
                </div>
              )}
              {!primarySlug && <p className="org-field-hint">Your shareable event URL is generated when you save this step. You can customise it afterwards.</p>}
            </OrganizerFormSection>
          )}

          {activeStep === "schedule" && (
            <OrganizerFormSection id="date-and-time" title={activeStepDetails.title} description={activeStepDetails.description} icon={Clock3}>
              <div className="org-form-grid">
                <OrganizerField label="Start date and time" htmlFor="event-start">
                  <Input className="org-control" id="event-start" type="datetime-local" value={draft.startsAt} onChange={(event) => updateField("startsAt", event.target.value)} />
                </OrganizerField>
                <OrganizerField label="End date and time" htmlFor="event-end">
                  <Input className="org-control" id="event-end" type="datetime-local" value={draft.endsAt} onChange={(event) => updateField("endsAt", event.target.value)} />
                </OrganizerField>
                <div className="org-span-2"><OrganizerField label="Timezone" htmlFor="event-timezone" hint="Use an IANA timezone such as Africa/Lagos."><Input className="org-control" id="event-timezone" value={draft.timezone} onChange={(event) => updateField("timezone", event.target.value)} maxLength={100} placeholder="Africa/Lagos" /></OrganizerField></div>
              </div>
            </OrganizerFormSection>
          )}

          {activeStep === "location" && (
            <OrganizerFormSection id="event-location" title={activeStepDetails.title} description={activeStepDetails.description} icon={MapPin}>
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
          )}

          {activeStep === "cover" && (
            <OrganizerFormSection id="event-cover" title={activeStepDetails.title} description={activeStepDetails.description} icon={ImagePlus}>
              <div className="org-cover-upload">
                <OrganizerCoverPreview src={previewCover} />
                <input
                  ref={fileInputRef}
                  className="org-file-input"
                  type="file"
                  accept={allowedImageTypes.join(",")}
                  aria-label="Choose event cover image"
                  onChange={(event) => { handleFileSelection(event.target.files?.[0]); event.target.value = ""; }}
                />
                <div className="org-upload-actions">
                  <Button type="button" variant="outline" className="org-action org-action--outline" onClick={() => fileInputRef.current?.click()} disabled={isSaving || isUploadingCover}>
                    <Upload className="org-icon" />{selectedCoverFile || draft.coverImageUrl ? "Replace image" : "Choose image"}
                  </Button>
                  {(selectedCoverFile || draft.coverImageUrl) && (
                    <Button type="button" variant="ghost" className="org-action org-action--ghost" onClick={() => { setSelectedCoverFile(null); updateField("coverImageUrl", ""); if (fileInputRef.current) fileInputRef.current.value = ""; }} disabled={isSaving || isUploadingCover}>
                      <X className="org-icon" />Remove
                    </Button>
                  )}
                </div>
                <p className="org-field-hint">JPG, PNG, WebP or AVIF · Maximum 5 MB · 16:9 recommended.</p>
                {selectedCoverFile && <p className="org-upload-selected">{selectedCoverFile.name} · {(selectedCoverFile.size / 1024 / 1024).toFixed(2)} MB</p>}
                {isUploadingCover && <p className="org-upload-selected" role="status">Uploading your cover image…</p>}
              </div>
            </OrganizerFormSection>
          )}

          <div className="org-wizard-actions">
            <Button type="button" variant="outline" className="org-action org-action--outline" onClick={() => void handleBack()} disabled={isSaving}>
              <ArrowLeft className="org-icon" />Back
            </Button>
            <Button type="submit" className="org-action org-action--primary" disabled={isSaving || isUploadingCover}>
              {isUploadingCover ? "Uploading…" : isSaving ? "Saving…" : activeStep === "cover" ? (isEditing ? "Save changes" : "Save draft") : "Save & Continue"}
              {activeStep !== "cover" && <ArrowRight className="org-icon" />}
            </Button>
          </div>
          <p className="org-wizard-footnote">{activeStep === "cover" ? "Your event remains a draft. Saving does not publish it." : "Your progress is saved before moving to the next step."}</p>
        </form>
      </div>
    </main>
  );
}
