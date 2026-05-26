import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  CloudSun,
  Droplets,
  Facebook,
  Instagram,
  Landmark,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  MessageSquareText,
  Microscope,
  Phone,
  Satellite,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Tractor,
  Twitter,
  UserCog,
  Users,
} from "lucide-react";
import heroImage from "@/assets/krisharthi-hero.jpg";
import farmerImage from "@/assets/krisharthi-farmer.jpg";
import irrigationImage from "@/assets/krisharthi-irrigation.jpg";
import crop from "@/assets/krisharthi-crop.jpg";
import market from "@/assets/krisharthi-market.jpg";
import schemes from "@/assets/krisharthi-schemes.jpg";
import disease from "@/assets/krisharthi-disease.jpg";

const navItems = [
  { label: "Solutions", href: "#services" },
  { label: "Access", href: "#access" },
  { label: "How it works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];
const stats = [
  { value: "10,000+", label: "Farmers Supported" },
  { value: "500+", label: "Villages Connected" },
  { value: "95%", label: "Yield Improvement Impact" },
];
const roleCards = [
  {
    title: "Farmer Access",
    cta: "Login / Sign Up as Farmer",
    href: "/auth",
    icon: Sprout,
    features: [ "Weather alerts", "Disease detection", "Scheme recommendations"],
  },
  {
    title: "Expert Access",
    cta: "Login as Agriculture Expert",
    href: "/auth",
    icon: Microscope,
    features: ["Farmer consultation dashboard", "Crop analytics", "Advisory system"],
  },
  {
    title: "Super Admin",
    cta: "Admin Dashboard",
    href: "/auth",
    icon: ShieldCheck,
    features: ["Platform analytics", "User management", "Data insights"],
  },
];
const services = [
  {
    title: "AI Advisory",
    description: "Smart irrigation, pest alerts, and crop health recommendations based on AI analysis and local conditions.",
    icon: Bot,
    image: irrigationImage,
  },
  {
    title: "Expert Connect",
    description: "Get connected with agriculture experts for personalized guidance and support.",
    icon: MessageSquareText,
    image: farmerImage,
  },
  {
    title: "Market Price Data",
    description: "Access market price data for crops.",
    icon: ShoppingBag,
    image: market,
  },
  {
    title: "Crop Recommendation",
    description: "Get best crop recommendation based on soil type, weather and ph levels.",
    icon: Droplets,
    image: crop,
  },
  {
    title: "Plant Disease Detection",
    description: "Upload a photo of your crop and get instant diagnosis of diseases and pests.",
    icon: Microscope,
    image: disease,
  },{
    title: "Scheme Recommendation",
    description: "Get best crop schemes based on your crop and region.",
    icon: Landmark,
    image: schemes,
  }
];
const usps = [
  { icon: Leaf, title: "Built for India", text: "Designed around Indian crops, regions, and farmer workflows." },
  { icon: Bot, title: "AI Disease Detection", text: "Identify symptoms early and receive practical treatment guidance." },
  { icon: CloudSun, title: "Live Weather Insights", text: "Real-time weather, alerts, and crop-stage recommendations." },
  { icon: Phone, title: "Mobile First", text: "Simple, responsive experience for rural mobile users." },
  { icon: Users, title: "Expert Connection", text: "Forward important crop questions directly to agriculture experts." },
  { icon: Landmark, title: "Scheme Guidance", text: "Find government schemes that match farm and crop profiles." },
];
const steps = [
  { title: "Sign Up / Register", icon: Users },
  { title: "Add Farm Details", icon: MapPin },
  { title: "Get AI Insights", icon: Bot },
  { title: "Improve Yield", icon: BarChart3 },
];
const faqs = [
  {
    question: "How does AI help farmers?",
    answer: "AI-based tools can analyze crop health, detect diseases, predict weather patterns, and provide timely recommendations to improve yield and reduce losses.",
  },
  {
    question: "Is it free for farmers?",
    answer: "Farmers can start with core advisory features for free. Advanced consultation and marketplace services can be expanded based on platform plans.",
  },
  {
    question: "How accurate are predictions?",
    answer: "Predictions improve with local farm details, weather data, and expert validation. Krisharthi presents recommendations as decision support, not a replacement for field inspection.",
  },
  {
    question: "Can I talk to experts?",
    answer: "Yes. Farmers can forward selected AI responses to agriculture experts for a more personalized answer through the expert dashboard workflow.",
  },
];
const Landing = () => {
  return (
    <div className="min-h-screen bg-landing-mist text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/82 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center" aria-label="Krisharthi home">
            <img src="/text logo.png" alt="Krisharthi" className="h-28 w-auto sm:h-18" />
          </Link>
          <div className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/auth">Login</Link>
            </Button>
            <Button asChild variant="warm" size="sm" className="rounded-full">
              <Link to="/registration">Register As A Farmer <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </nav>
      </header>
      <main>
        <section className="relative min-h-[760px] overflow-hidden lg:min-h-[690px]">
          <img src={heroImage} alt="Smart Indian farmland with crops, tractor and drone" className="absolute inset-0 h-full w-full object-cover" width={1600} height={900} />
          <div className="absolute inset-0 bg-gradient-hero" />
          <div className="relative mx-auto flex min-h-[760px] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[690px] lg:px-8">
            <div className="max-w-3xl animate-fade-up text-primary-foreground">
              <div className="mb-24 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/12 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur-md">
              </div>
              <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-7xl">
                Empowering Indian Farmers with Smart Technology & AI
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-primary-foreground/88 sm:text-lg">
                Helping farmers make data-driven decisions with crop irrigation insights, and expert guidance.
              </p>
            </div>
            <div className="mt-12 grid max-w-4xl gap-3 sm:grid-cols-3">
              {stats.map((stat, index) => (
                <div key={stat.label} className="animate-fade-up rounded-2xl border border-primary-foreground/18 bg-primary-foreground/14 p-5 text-primary-foreground shadow-soft backdrop-blur-md" style={{ animationDelay: `${index * 100}ms` }}>
                  <p className="text-3xl font-black text-landing-sun">{stat.value}</p>
                  <p className="mt-1 text-sm font-semibold text-primary-foreground/82">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="access" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Role-based access</p>
            <h2 className="mt-3 text-3xl font-black text-landing-forest sm:text-5xl">One platform for farmers, experts, and administrators</h2>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {roleCards.map((role) => {
              const Icon = role.icon;
              return (
                <Card key={role.title} className="group overflow-hidden rounded-3xl border-border/70 shadow-soft transition-all duration-300 hover:-translate-y-2 hover:shadow-card-hover">
                  <CardContent className="p-7">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-2xl font-black text-foreground">{role.title}</h3>
                    <ul className="mt-5 space-y-3">
                      {role.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" /> {feature}
                        </li>
                      ))}
                    </ul>
                    <Button asChild variant="farmer" className="mt-7 w-full rounded-full">
                      <Link to={role.href}>{role.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
        <section id="services" className="bg-background py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Solutions</p>
              <h2 className="mt-3 text-3xl font-black text-landing-forest sm:text-5xl">Smart services for every farm decision</h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <Card key={service.title} className="group overflow-hidden rounded-3xl shadow-soft transition-all duration-300 hover:-translate-y-2 hover:shadow-card-hover">
                    <div className="relative h-48 overflow-hidden">
                      <img src={service.image} alt={service.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" width={1024} height={768} />
                      <div className="absolute inset-0 bg-gradient-to-t from-landing-forest/75 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-background/90 text-primary shadow-soft backdrop-blur-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-black">{service.title}</h3>
                      <p className="mt-3 min-h-16 text-sm leading-6 text-muted-foreground">{service.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Why Krisharthi</p>
            <h2 className="mt-3 text-3xl font-black text-landing-forest sm:text-5xl">Built for real Indian farming conditions</h2>
            <p className="mt-5 text-muted-foreground">From crop disease to scheme discovery, Krisharthi brings AI, local intelligence, and expert support into one farmer-friendly platform.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {usps.map((usp) => {
              const Icon = usp.icon;
              return (
                <div key={usp.title} className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-card-hover">
                  <Icon className="h-6 w-6 text-primary" />
                  <h3 className="mt-4 font-black">{usp.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{usp.text}</p>
                </div>
              );
            })}
          </div>
        </section>
        <section id="how-it-works" className="bg-background py-20">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-3xl font-black text-landing-forest sm:text-5xl">How it works</h2>
            <div className="mt-14 grid gap-6 md:grid-cols-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="relative">
                    {index < steps.length - 1 && <div className="absolute left-1/2 top-8 hidden h-px w-full bg-border md:block" />}
                    <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-primary/20 bg-card text-primary shadow-soft">
                      <Icon className="h-7 w-7" />
                      <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">{index + 1}</span>
                    </div>
                    <h3 className="mt-5 font-black">{step.title}</h3>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-black text-landing-forest sm:text-5xl">Trusted by Indian farmers</h2>
          </div>
          <Card className="mt-12 overflow-hidden rounded-3xl shadow-soft">
            <div className="grid lg:grid-cols-[0.42fr_0.58fr]">
              <img src={farmerImage} alt="Indian farmer using Krisharthi advisory" className="h-full min-h-80 w-full object-cover" loading="lazy" width={1024} height={768} />
              <CardContent className="flex flex-col justify-center p-8 lg:p-12">
                <p className="text-4xl font-black text-primary">“</p>
                <blockquote className="text-2xl font-semibold leading-10 text-foreground">
                  Krisharthi helped detect crop disease early and saved my harvest. The expert advice was simple and actionable.
                </blockquote>
                {/* <div className="mt-8">
                  <p className="font-black">Ramesh Yadav</p>
                  <p className="text-sm text-muted-foreground">Paddy Farmer, Varanasi, Uttar Pradesh</p>
                </div> */}
              </CardContent>
            </div>
          </Card>
        </section>
        <section id="faq" className="bg-background py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">FAQ</p>
              <h2 className="mt-3 text-3xl font-black text-landing-forest sm:text-5xl">Frequently asked questions</h2>
            </div>
            <Accordion type="single" collapsible className="rounded-3xl border border-border bg-card px-6 shadow-soft">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.question} value={`faq-${index}`}>
                  <AccordionTrigger className="text-left font-black hover:no-underline">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
        <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[2rem] bg-gradient-warm p-8 text-center  shadow-card-hover sm:p-14">
            <h2 className="text-3xl font-black">Start Your Smart Farming Journey Today</h2>
            <p className="mx-auto mt-4 max-w-2xl text-primary-foreground/82">Register your farm, unlock AI insights, and connect with expert support for better decisions this season.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button className="rounded-full"><Link to="/registration">Register As A Farmer</Link></Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2"><Leaf className="h-7 w-7 text-primary" /><span className="text-2xl font-black text-landing-forest">Krisharthi</span></div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">India-based smart agriculture platform for crop intelligence, advisory, weather alerts, and farmer support.</p>
           
          </div>
          {[
            ["Services",'AI Advisory','Expert Connect','Market Price Data','Plant Disease Detection','Scheme Recommendation','Crop Recommendation'],
            ["Company", "About", "Experts", "Careers", "Contact"],
            ["Resources", "Schemes", "Weather", "Market Prices", "FAQs"],
          ].map(([heading, ...links]) => (
            <div key={heading}>
              <h3 className="font-black text-landing-forest">{heading}</h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {links.map((link) => <li key={link}>{link}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-border px-4 py-6 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex flex-wrap gap-4"><span>support@krisharthi.in</span></div>
          <div className="flex gap-3 text-primary"><Facebook className="h-4 w-4" /><Twitter className="h-4 w-4" /><Instagram className="h-4 w-4" /><Linkedin className="h-4 w-4" /><Mail className="h-4 w-4" /></div>
        </div>
      </footer>
    </div>
  );
};
export default Landing;