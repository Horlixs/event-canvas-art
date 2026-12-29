import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { getRecentTemplates, PublicTemplate } from "@/lib/templates";
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCircle2,
  Clock3, Compass, Download, Eye, Image as ImageIcon,
  LayoutDashboard, LogOut, MapPin, Menu, Palette, QrCode, Sparkles,
  Ticket, UsersRound, X, BarChart3
} from "lucide-react";

const SectionWrapper = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <motion.section
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.section>
);

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-7 lg:px-10";
const Homepage = () => {
  const { user, signOut } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [recentTemplates, setRecentTemplates] = useState<PublicTemplate[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    getRecentTemplates(3).then(setRecentTemplates).catch((err) => console.error("Error fetching recent templates:", err));
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleCreateNew = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem("canvas_editor_state");
    navigate("/create");
  };

  const userInitials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "?";

  const navLinks = [
    { label: "Event tools", href: "#event-tools" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Creative Studio", href: "#creative-studio" },
    { label: "Design gallery", href: "/explore" },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-paper text-ink selection:bg-brand-tint selection:text-ink">
      <header className="sticky top-0 z-[100] border-b border-line bg-paper backdrop-blur-xl">
        <div className={container}>
          <div className="flex h-[68px] items-center justify-between gap-5">
            <Link to="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label="Dummmy home">
              <img src="/favicon.ico" alt="" className="h-8 w-8 rounded-lg object-cover" />
              <span className="font-sans text-[23px] font-bold tracking-[-0.045em]">Dummmy<span className="text-primary">.</span></span>
            </Link>

            <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
              {navLinks.map((item) => item.href.startsWith("/") ? (
                <Link key={item.label} to={item.href} className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground">{item.label}</Link>
              ) : (
                <a key={item.label} href={item.href} className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground">{item.label}</a>
              ))}
            </nav>

            <div className="hidden items-center gap-3 sm:flex">
              {user ? (
                <div className="relative" ref={profileRef}>
                  <button onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} className="flex h-11 items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3 transition-colors hover:bg-soft">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{userInitials}</span>
                    <span className="max-w-[130px] truncate text-[13px] font-medium">{user.user_metadata?.full_name || user.email?.split("@")[0]}</span>
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} className="absolute right-0 top-full mt-2 w-[250px] overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-panel">
                        <div className="border-b border-line px-3 py-3">
                          <p className="truncate text-sm font-semibold">{user.user_metadata?.full_name || "Your account"}</p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        </div>
                        <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-soft"><LayoutDashboard size={16}/> Your dashboard</Link>
                        <a href="/create" onClick={(e) => { setProfileOpen(false); handleCreateNew(e); }} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-soft"><Palette size={16}/> Open creative studio</a>
                        <button onClick={async () => { setProfileOpen(false); await signOut(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-destructive hover:bg-destructive/5"><LogOut size={16}/> Sign out</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link to="/signin" className="rounded-full px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-soft">Sign in</Link>
                  <Link to="/signup"><Button className="h-11 rounded-full px-5 text-[13px]">Create your account <ArrowUpRight size={15}/></Button></Link>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 sm:hidden">
              {!user && <Link to="/signin" className="rounded-full px-3 py-2 text-xs font-medium">Sign in</Link>}
              <button onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface">
                {mobileOpen ? <X size={18}/> : <Menu size={18}/>}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {mobileOpen && (
              <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line lg:hidden">
                <div className="grid gap-1 py-3">
                  {navLinks.map((item) => item.href.startsWith("/") ? <Link key={item.label} to={item.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-soft">{item.label}</Link> : <a key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-soft">{item.label}</a>)}
                  {user ? <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-soft">Your dashboard</Link> : <Link to="/signup" onClick={() => setMobileOpen(false)} className="rounded-xl bg-primary px-3 py-3 text-sm font-semibold text-primary-foreground">Create your account</Link>}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute -right-48 top-0 h-[620px] w-[620px] rounded-full bg-brand-tint opacity-60 blur-3xl dark:opacity-20"/>
        <div className={container + " relative grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-[1.02fr_.98fr] lg:gap-9 lg:py-20"}>
          <div className="relative z-10 max-w-[520px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[.13em] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary"/> EVENT MANAGEMENT, MADE CLEARER
            </div>
            <h1 className="max-w-[680px] font-display text-[clamp(2.8rem,5.2vw,4.65rem)] font-medium leading-[.94] tracking-[-.055em]">
              Plan your event. <span className="italic text-primary">Bring every detail together.</span>
            </h1>
            <p className="mt-6 max-w-[510px] text-[15px] leading-7 text-muted-foreground sm:text-base">
              From the first details to event day, bring your planning, registrations, ticketing and attendee management into one organised experience.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to={user ? "/dashboard" : "/signup"}><Button className="h-12 rounded-full px-6 text-sm">{user ? "Go to your dashboard" : "Get started"} <ArrowRight size={16}/></Button></Link>
              <Link to="/explore" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 text-sm font-medium transition-colors hover:border-primary/30 hover:bg-soft">Browse the design gallery <Compass size={16}/></Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-primary"/> Event creation & publishing</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-primary"/> Registration & ticketing</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-primary"/> Attendee management</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] lg:ml-auto">
            <div className="absolute -left-5 top-12 h-28 w-28 rounded-full border border-primary/20"/>
            <div className="absolute -right-6 bottom-8 h-36 w-36 rounded-full bg-brand-tint opacity-70 blur-2xl"/>
            <div className="relative rounded-[24px] border border-line bg-surface p-3 shadow-panel">
              <div className="flex items-center justify-between border-b border-line px-3 pb-4 pt-2">
                <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">Dummmy / Workspace</p><p className="mt-1 font-sans text-base font-semibold">Your event, in view.</p></div>
                <span className="rounded-full bg-brand-tint px-3 py-1.5 text-[10px] font-semibold text-primary">EVENT OVERVIEW</span>
              </div>
              <div className="p-2 pt-4 sm:p-3">
                <div className="relative overflow-hidden rounded-2xl bg-[#3d3029] p-5 text-[#fff8ef] sm:p-6">
                  <div className="absolute inset-0 opacity-30" style={{backgroundImage:"radial-gradient(circle at 80% 15%, #d58a65 0, transparent 34%), linear-gradient(135deg, #3d3029, #211b18)"}}/>
                  <div className="relative">
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#f3c5aa]"><CalendarDays size={14}/> Event workspace</div>
                    <p className="mt-6 max-w-[320px] font-sans text-[28px] font-semibold leading-[1.05] tracking-[-.035em] sm:text-[34px]">Make room for something memorable.</p>
                    <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/75"><span className="inline-flex items-center gap-1.5"><MapPin size={13}/> Your venue</span><span>·</span><span className="inline-flex items-center gap-1.5"><Clock3 size={13}/> Your schedule</span></div>
                  </div>
                  <div className="absolute -bottom-12 -right-6 h-40 w-40 rounded-full border border-white/15"/>
                </div>
                <div className="grid grid-cols-3 gap-2.5 py-3">
                  {[
                    {icon:Ticket,label:"Tickets",detail:"Set admission"},
                    {icon:UsersRound,label:"Attendees",detail:"Know your guests"},
                    {icon:QrCode,label:"Check-in",detail:"Welcome with ease"},
                  ].map(({icon:Icon,label,detail})=><div key={label} className="rounded-xl border border-line bg-paper p-3"><div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-brand-tint text-primary"><Icon size={16}/></div><p className="text-xs font-semibold">{label}</p><p className="mt-1 text-[10px] leading-snug text-muted-foreground">{detail}</p></div>)}
                </div>
                <div className="flex items-center justify-between rounded-xl bg-soft px-4 py-3">
                  <div className="flex items-center gap-2.5"><div className="grid h-8 w-8 place-items-center rounded-full bg-surface text-primary"><Check size={15}/></div><div><p className="text-xs font-semibold">All the moving parts, together</p><p className="mt-0.5 text-[10px] text-muted-foreground">From planning through event day</p></div></div>
                  <ArrowUpRight size={16} className="text-muted-foreground"/>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-panel sm:flex">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-tint text-primary"><BarChart3 size={18}/></div>
              <div><p className="text-xs font-semibold">A clearer view</p><p className="text-[10px] text-muted-foreground">Keep every detail in reach</p></div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y border-line bg-surface">
        <div className={container + " grid gap-5 py-5 sm:grid-cols-3 sm:gap-7"}>
          {[
            {icon:CalendarDays,title:"Plan with clarity",copy:"Set up event details, dates and venues."},
            {icon:Ticket,title:"Make attendance simple",copy:"Offer registration and ticket options."},
            {icon:UsersRound,title:"Stay in control",copy:"Keep attendee information organised."},
          ].map(({icon:Icon,title,copy})=><div key={title} className="flex items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-primary"><Icon size={18}/></div><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted-foreground">{copy}</p></div></div>)}
        </div>
      </div>

      <SectionWrapper className={container + " py-16 sm:py-20"} >
        <div id="how-it-works" className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div className="max-w-md">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[.16em] text-primary">A more organised way to run events</p>
            <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-.035em] sm:text-[40px]">From first idea to doors open.</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">Keep the moving parts of your event connected. Dummmy is designed to help organisers plan, publish and manage the experience from one place.</p>
            <Link to="/signup" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3 transition-all">Plan your next event <ArrowRight size={16}/></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {number:"01",icon:CalendarDays,title:"Create & publish",copy:"Build an event page with the details your audience needs, then make it discoverable."},
              {number:"02",icon:Ticket,title:"Manage registration",copy:"Choose whether your event is open, registration-based or ticketed."},
              {number:"03",icon:UsersRound,title:"Organise attendees",copy:"Keep registrations and attendee information together in one workspace."},
              {number:"04",icon:QrCode,title:"Run event day",copy:"Make check-in smoother and keep track of attendance as people arrive."},
            ].map(({number,icon:Icon,title,copy})=><article key={number} className="rounded-xl border border-line bg-surface p-5 transition-colors hover:bg-soft sm:p-6"><div className="flex items-center justify-between"><span className="font-display text-2xl text-primary">{number}</span><Icon size={20} className="text-primary"/></div><h3 className="mt-6 font-sans text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></article>)}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper className="border-y border-line bg-soft/65 py-16 sm:py-20">
        <div id="event-tools" className={container}>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[.16em] text-primary">Everything has its place</p>
            <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-.035em] sm:text-[40px]">Everything you need to manage an event.</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">From publishing an event to welcoming attendees, keep the important parts of event management connected.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {[
              {icon:Compass,title:"Event discovery",copy:"Give people a place to find events that interest them and explore what's happening."},
              {icon:Ticket,title:"Flexible ticketing",copy:"Support free registration and paid admission, with options that suit your event."},
              {icon:UsersRound,title:"Attendee management",copy:"Keep guest lists, registrations and attendee details organised."},
              {icon:BarChart3,title:"Event oversight",copy:"Get a clearer view of registrations, attendance and how your event is progressing."},
            ].map(({icon:Icon,title,copy})=><article key={title} className="min-h-[190px] rounded-xl border border-line bg-surface p-5"><div className="mb-6 grid h-10 w-10 place-items-center rounded-xl bg-brand-tint text-primary"><Icon size={19}/></div><h3 className="font-sans text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></article>)}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper className={container + " py-16 sm:py-20"}>
        <div id="creative-studio" className="relative overflow-hidden rounded-[18px] bg-[#30231f] px-6 py-8 text-[#fff8ef] sm:px-9 sm:py-10 lg:px-12">
          <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border border-[#f5c4a5]/15"/>
          <div className="absolute -bottom-40 right-28 h-80 w-80 rounded-full bg-[#aa4128]/35 blur-3xl"/>
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_.85fr]">
            <div className="max-w-xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.15em] text-[#f4c6ad]"><Sparkles size={13}/> OPTIONAL CREATIVE TOOLS</div>
              <h2 className="font-sans text-3xl font-semibold leading-[1.12] tracking-[-.035em] sm:text-[40px]">Create the visuals that bring your event to life.</h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/70">Design event announcements, promotional graphics and profile visuals with the Creative Studio. It works independently, or alongside your event when you need it.</p>
              <a href="/create" onClick={handleCreateNew} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#f7c3a4] px-6 text-sm font-semibold text-[#30231f] transition-colors hover:bg-[#ffdabf]">Open the Creative Studio <ArrowUpRight size={16}/></a>
            </div>
            <div className="relative mx-auto w-full max-w-[350px]">
              <div className="rotate-[-5deg] rounded-[18px] border border-white/15 bg-[#f3dfc9] p-3 text-[#34251e] shadow-2xl">
                <div className="flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[14px] bg-[#d8b99d] p-6">
                  <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[.2em]"><span>Independent gathering</span><span>01 / 05</span></div>
                  <div><p className="font-display text-[clamp(3rem,6vw,5rem)] leading-[.82] tracking-[-.06em]">MAKE<br/>A MOMENT.</p><div className="mt-5 h-px w-12 bg-[#34251e]/50"/><p className="mt-4 text-[10px] font-semibold uppercase tracking-[.17em]">Ideas become experiences.</p></div>
                  <div className="flex items-end justify-between text-[9px] font-semibold uppercase tracking-[.13em]"><span>Dummmy Creative Studio</span><span>YOUR DESIGN</span></div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-2 flex items-center gap-2 rounded-xl border border-white/15 bg-[#45332b] px-4 py-3 text-xs text-white shadow-xl"><Palette size={15} className="text-[#f7c3a4]"/> Design independently. Connect when you want.</div>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {recentTemplates.length > 0 && (
        <SectionWrapper className={container + " pb-16 sm:pb-20"}>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-3 text-[11px] font-semibold uppercase tracking-[.16em] text-primary">FROM THE CREATIVE COMMUNITY</p><h2 className="font-display text-3xl font-semibold tracking-[-.035em] sm:text-[40px]">Discover community designs.</h2><p className="mt-3 text-sm text-muted-foreground">Browse public designs and find inspiration for your next creation.</p></div>
            <Link to="/explore" className="hidden items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-xs font-semibold transition-colors hover:bg-soft sm:inline-flex">Browse designs <ArrowUpRight size={15}/></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentTemplates.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07, duration: .45 }}>
                <Link to={`/dp/${t.custom_slug || t.slug}`} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-xl border border-line bg-surface transition-all hover:-translate-y-1 hover:shadow-panel">
                  <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: t.background_color }}>
                    {t.background_image ? <img src={t.background_image} alt={t.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"/> : <div className="flex h-full items-center justify-center"><ImageIcon size={34} className="text-ink opacity-20"/></div>}
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-2 text-[10px] font-semibold text-ink opacity-0 shadow transition-opacity group-hover:opacity-100">View design <ArrowUpRight size={12}/></span>
                  </div>
                  <div className="p-4"><h3 className="truncate text-sm font-semibold transition-colors group-hover:text-primary">{t.name}</h3>{t.creator_name && <p className="mt-1.5 truncate text-xs text-muted-foreground">By {t.creator_name}</p>}<div className="mt-3 flex items-center gap-4 text-[10px] text-muted-foreground"><span className="inline-flex items-center gap-1"><Eye size={12}/> {(t.views || 0).toLocaleString()}</span><span className="inline-flex items-center gap-1"><Download size={12}/> {(t.downloads || 0).toLocaleString()}</span><span className="inline-flex items-center gap-1"><Clock3 size={12}/> {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div></div>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 sm:hidden"><Link to="/explore" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface text-sm font-medium">Browse designs <ArrowRight size={15}/></Link></div>
        </SectionWrapper>
      )}

      <SectionWrapper className="border-t border-line bg-surface py-16 sm:py-20">
        <div className={container + " flex flex-col items-start justify-between gap-8 md:flex-row md:items-center"}>
          <div className="max-w-2xl"><p className="mb-3 text-[11px] font-semibold uppercase tracking-[.16em] text-primary">YOUR NEXT EVENT STARTS HERE</p><h2 className="font-sans text-3xl font-semibold leading-[1.12] tracking-[-.035em] sm:text-[40px]">Ready to bring people together?</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">Create an account and take the first step towards a more organised event.</p></div>
          <Link to="/signup" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">Get started <ArrowRight size={16}/></Link>
        </div>
      </SectionWrapper>

      <footer className="bg-paper pb-8 pt-16">
        <div className={container}>
          <div className="grid gap-12 border-b border-line pb-12 md:grid-cols-[1.2fr_2fr]">
            <div className="max-w-sm">
              <Link to="/" className="inline-flex items-center gap-2"><img src="/favicon.ico" alt="" className="h-8 w-8 rounded-lg"/><span className="font-sans text-[21px] font-bold tracking-[-.04em]">Dummmy<span className="text-primary">.</span></span></Link>
              <p className="mt-4 max-w-xs text-sm leading-7 text-muted-foreground">An event management platform for planning experiences, organising attendees and bringing people together—with creative tools when you need them.</p>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              <div className="flex flex-col gap-3"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">Platform</p><a href="#event-tools" className="text-sm hover:text-primary">Event tools</a><Link to="/explore" className="text-sm hover:text-primary">Design gallery</Link><Link to="/signup" className="text-sm hover:text-primary">Create account</Link></div>
              <div className="flex flex-col gap-3"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">Creative</p><a href="#creative-studio" className="text-sm hover:text-primary">Creative Studio</a><a href="/create" onClick={handleCreateNew} className="text-sm hover:text-primary">Create a design</a><Link to="/explore" className="text-sm hover:text-primary">Browse designs</Link></div>
              <div className="flex flex-col gap-3"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">Your account</p><Link to="/signin" className="text-sm hover:text-primary">Sign in</Link><Link to="/signup" className="text-sm hover:text-primary">Create account</Link><Link to="/dashboard" className="text-sm hover:text-primary">Dashboard</Link></div>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Dummmy. All rights reserved.</p><p>Made to bring every part of your event together.</p></div>
          <div className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden pt-10"><p aria-hidden="true" className="w-full select-none whitespace-nowrap text-center font-sans text-[22vw] font-extrabold leading-[.78] tracking-[-.07em] text-ink opacity-[0.055]">Dummmy</p></div>
        </div>
      </footer>
    </main>
  );
};

export default Homepage;
