import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Check, Compass, Home, LayoutDashboard, Loader2, LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import "./organizer.css";

type ShellProps = { children: ReactNode; narrow?: boolean; auth?: boolean };
export function OrganizerAppShell({ children, narrow = false, auth = false }: ShellProps) {
  return <main className="org-app"><div className={auth ? "org-page org-page--auth" : narrow ? "org-page org-page--narrow" : "org-page"}>{children}</div></main>;
}

export function OrganizerTopBar({ onSignOut, back = false }: { onSignOut?: () => void; back?: boolean }) {
  const links = [{ to: "/", label: "Home", icon: Home }, { to: "/dashboard", label: "Designs", icon: LayoutDashboard }, { to: "/explore", label: "Explore", icon: Compass }, { to: "/create", label: "Create design", icon: Plus }];
  return <header className="org-topbar"><div className="org-topbar-inner">
    <div className="org-brand-group"><Link to="/" className="org-brand">Dummmy<span className="org-brand-dot">.</span></Link>{back && <span className="org-topbar-context">/ Event setup</span>}</div>
    <nav className="org-nav" aria-label="Main navigation">{links.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="org-nav-link"><Icon className="org-icon" />{label}</Link>)}</nav>
    <div className="org-topbar-actions">{back ? <Link to="/organizer" className="org-nav-link"><ArrowRight className="org-icon org-icon--back" /> Organiser</Link> : onSignOut ? <Button type="button" variant="ghost" size="icon" className="org-action org-action--ghost" onClick={onSignOut} aria-label="Sign out"><LogOut className="org-icon" /></Button> : null}</div>
  </div>
  <nav className="org-mobile-nav" aria-label="Mobile navigation">{links.map(({ to, label }) => <Link key={to} to={to} className="org-nav-link">{label}</Link>)}<Link to="/organizer" className="org-nav-link">Organiser</Link></nav>
  </header>;
}

export function OrganizerBreadcrumbs({ current, includeHome = true }: { current: string; includeHome?: boolean }) {
  return <nav aria-label="Breadcrumb" className="org-breadcrumbs">{includeHome && <><Link to="/">Home</Link><span aria-hidden="true">/</span></>}<Link to="/organizer">Organiser</Link><span aria-hidden="true">/</span><span aria-current="page" className="org-breadcrumb-current">{current}</span></nav>;
}

export function OrganizerPageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <header className="org-page-header"><div>{eyebrow && <p className="org-eyebrow">{eyebrow}</p>}<h1 className="org-page-title">{title}</h1>{description && <p className="org-page-description">{description}</p>}</div>{action}</header>;
}

export function OrganizerSectionHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="org-section-header"><div><h2 className="org-section-title">{title}</h2>{description && <p className="org-section-description">{description}</p>}</div>{action}</div>;
}

export function OrganizerSurface({ children, className = "", flat = false, id }: { children: ReactNode; className?: string; flat?: boolean; id?: string }) {
  return <section id={id} className={["org-surface", flat ? "org-surface--flat" : "", className].filter(Boolean).join(" ")}>{children}</section>;
}

export function OrganizerMetric({ label, value, icon: Icon }: { label: string; value: number; icon: typeof CalendarDays }) {
  return <OrganizerSurface flat><div className="org-metric"><div><div className="org-metric-label">{label}</div><div className="org-metric-value">{value}</div></div><span className="org-metric-icon"><Icon className="org-icon" /></span></div></OrganizerSurface>;
}

export function OrganizerStatus({ status }: { status: string }) {
  const key = ["published", "paused", "cancelled", "archived", "draft"].includes(status) ? status : "draft";
  return <span className={"org-status org-status--" + key}>{status}</span>;
}

export function OrganizerLoadingState() {
  return <div className="org-surface org-loading" role="status" aria-label="Loading"><Loader2 className="org-icon org-spin" /></div>;
}

export function OrganizerErrorState({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return <div className="org-surface org-feedback" role="alert"><h2 className="org-feedback-title">{title}</h2><p className="org-feedback-copy">{message}</p><Button type="button" variant="outline" className="org-action org-action--outline" onClick={onRetry}>Try again</Button></div>;
}

export function OrganizerEmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="org-surface org-empty"><span className="org-empty-icon"><CalendarDays className="org-icon" /></span><h3 className="org-empty-title">{title}</h3><p className="org-empty-copy">{description}</p>{action && <div className="org-empty-action">{action}</div>}</div>;
}

export function OrganizerEventRow({ event, formatDate, formatUpdated, onEdit }: { event: { id: string; title: string; status: string; starts_at: string | null; updated_at: string; location_type: string; city: string | null }; formatDate: (value: string | null) => string; formatUpdated: (value: string) => string; onEdit: string }) {
  const content = <><div className="org-event-copy"><p className="org-event-title">{event.title}</p><p className="org-event-subtitle">{event.city || (event.location_type === "online" ? "Online event" : "Location to be added")}</p></div><div><OrganizerStatus status={event.status} /></div><p className="org-event-meta">{formatDate(event.starts_at)}</p><div className="org-event-action"><span className="org-event-updated">{formatUpdated(event.updated_at)}</span>{event.status === "draft" ? <span className="org-event-action-copy">Continue editing <ArrowRight className="org-icon" /></span> : <span className="org-event-disabled">Drafts only</span>}</div></>;
  return event.status === "draft" ? <Link to={onEdit} aria-label={"Continue editing " + event.title} className="org-event-row">{content}</Link> : <div className="org-event-row">{content}</div>;
}

export function OrganizerFormProgress({ sections, activeStep, onSelect }: { sections: { id: string; label: string; complete: boolean }[]; activeStep: string; onSelect: (step: string) => void }) {
  const completed = sections.filter((section) => section.complete).length;
  const percent = Math.round((completed / sections.length) * 100);
  return <section className="org-surface org-progress-card" aria-label="Event details">
    <div className="org-progress-head">
      <div className="org-progress-intro"><span className="org-progress-kicker">YOUR EVENT</span><h2 className="org-surface-title">Event details</h2><p className="org-surface-description">A few focused steps to get your event ready.</p></div>
      <p className="org-progress-count"><strong>{completed}</strong><span> of {sections.length} steps complete</span></p>
    </div>
    <div className="org-progress-track" role="progressbar" aria-label="Event setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div className="org-progress-fill" style={{ width: percent + "%" }} /></div>
    <nav className="org-progress-steps" aria-label="Event details steps">
      {sections.map((section, index) => {
        const active = activeStep === section.id;
        return <button key={section.id} type="button" onClick={() => onSelect(section.id)} aria-current={active ? "step" : undefined} className={["org-progress-step", section.complete ? "org-progress-step--complete" : "", active ? "org-progress-step--active" : ""].filter(Boolean).join(" ")}>
          <span className="org-step-number">{section.complete ? <Check className="org-icon" /> : index + 1}</span>
          <span>{section.label}</span>
        </button>;
      })}
    </nav>
  </section>;
}

export function OrganizerFormSection({ id, title, description, icon: Icon, children }: { id: string; title: string; description?: string; icon: typeof CalendarDays; children: ReactNode }) {
  return <OrganizerSurface id={id} className="org-form-section"><div className="org-form-section-head"><span className="org-form-section-icon"><Icon /></span><div><h2 className="org-surface-title">{title}</h2>{description && <p className="org-surface-description">{description}</p>}</div></div><div className="org-form-section-body">{children}</div></OrganizerSurface>;
}

export function OrganizerField({ label, htmlFor, hint, required, children }: { label: string; htmlFor?: string; hint?: string; required?: boolean; children: ReactNode }) {
  return <div className="org-field">{htmlFor ? <label className="org-field-label" htmlFor={htmlFor}>{label}{required && <span className="org-required">*</span>}</label> : <span className="org-field-label">{label}{required && <span className="org-required">*</span>}</span>}{children}{hint && <p className="org-field-hint">{hint}</p>}</div>;
}

export function OrganizerCoverPreview({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return <div className="org-cover-preview">{src && !failed ? <img src={src} alt="Event cover preview" onError={() => setFailed(true)} /> : <div className="org-cover-placeholder"><span className="org-cover-placeholder-icon"><Plus className="org-icon" /></span><span>{failed ? "Image preview unavailable" : "Cover image preview"}</span></div>}</div>;
}

export function OrganizerSavePanel({ editing, pending, onCancel }: { editing: boolean; pending: boolean; onCancel: () => void }) {
  return <OrganizerSurface><div className="org-save-panel"><h2 className="org-save-title">Save your progress</h2><p className="org-save-copy">Your event stays a draft. Saving does not publish it or make it available in public discovery.</p><Button type="submit" disabled={pending} className="org-action org-action--primary org-action--block">{pending ? <Loader2 className="org-icon org-spin" /> : null}{editing ? "Save changes" : "Save draft"}</Button><Button type="button" variant="ghost" onClick={onCancel} className="org-action org-action--ghost org-action--block org-cancel-action">Cancel</Button></div></OrganizerSurface>;
}

export function OrganizerWorkspacePanel({ children }: { children: ReactNode }) {
  return <OrganizerSurface className="org-setup-form"><div className="org-surface-header"><p className="org-eyebrow">Workspace setup</p><h2 className="org-surface-title">Set up your workspace</h2><p className="org-surface-description">Create the organiser identity you'll use to manage your events.</p></div><div className="org-surface-body">{children}</div></OrganizerSurface>;
}
