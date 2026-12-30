import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, MapPin, Clock, CheckCircle2, Briefcase, Phone, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BonlifeLogo from '@/components/BonlifeLogo';
import { getJobBySlug, type Job } from '@/data/jobs';
import { useSeo, SITE_URL } from '@/hooks/use-seo';
import JobApplyForm from '@/components/JobApplyForm';

const esc = (t: string) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));

// Google for Jobs: https://developers.google.com/search/docs/appearance/structured-data/job-posting
const jobPostingLd = (job: Job) => {
  const [city] = job.location.split(',');
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description:
      `<p>${esc(job.description)}</p>` +
      `<p><strong>Qué hará:</strong></p><ul>${job.responsibilities.map((r) => `<li>${esc(r.title)}: ${esc(r.description)}</li>`).join('')}</ul>` +
      `<p><strong>Qué buscamos:</strong></p><ul>${job.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` +
      `<p>${esc(job.shift)} · ${esc(job.type)}. Aplique en ${SITE_URL}/empleos/${job.slug} o por WhatsApp al 829-987-6764.</p>`,
    datePosted: job.postedAt,
    validThrough: `${job.validThrough}T23:59:00-04:00`,
    employmentType: job.type === 'Tiempo completo' ? 'FULL_TIME' : 'PART_TIME',
    directApply: true,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Bonlife Oil',
      sameAs: SITE_URL,
      logo: `${SITE_URL}/bonlife-logo-square.png`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: city.trim(),
        addressRegion: 'La Altagracia',
        addressCountry: 'DO',
      },
    },
    url: `${SITE_URL}/empleos/${job.slug}`,
  };
};

const JobDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const job = getJobBySlug(slug);
  useSeo({
    title: job ? `Empleo: ${job.title} en ${job.location.split(",")[0]} | Bonlife Oil` : 'Empleos | Bonlife Oil',
    description: job ? job.summary : 'Vacantes de empleo en Bonlife Oil.',
    path: `/empleos/${job?.slug ?? slug}`,
    noindex: !job,
    jsonLd: job?.postedAt ? jobPostingLd(job) : undefined,
  });

  if (!job) {
    return <Navigate to="/empleos" replace />;
  }

  const whatsappMessage = encodeURIComponent(
    `Hola Bonlife, quiero aplicar a la posición de ${job.title} (${job.shift}) en ${job.location}.`
  );
  // Same tab on purpose: Facebook/Instagram in-app browsers (where ads open) often fail
  // to hand a new-tab wa.me link to the WhatsApp app.
  const whatsappHref = `https://wa.me/18299876764?text=${whatsappMessage}`;
  const phoneHref = 'tel:+18299876764';
  const phoneLabel = '+1 (829) 987-6764';
  // Whop Ads conversions: the form counts as an application; WhatsApp and call taps as contacts.
  const trackApply = (kind: 'form' | 'whatsapp' | 'call' = 'whatsapp') => {
    const whop = (window as unknown as { whop?: { track: (...args: unknown[]) => void } }).whop;
    if (kind === 'form') whop?.track('submit_application', { content_name: job.slug });
    else whop?.track('contact', { content_name: `${job.slug}:${kind}` });
    whop?.track('lead', { content_name: `${job.slug}:${kind}` });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-foreground text-primary-foreground">
        <div className="container mx-auto px-4 py-3 sm:py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <BonlifeLogo variant="light" className="text-2xl sm:text-3xl" />
          </Link>
          <Link to="/empleos">
            <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10 text-xs sm:text-sm">
              <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Volver a </span>Empleos
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-foreground text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[60%] bg-accent rounded-full blur-[100px]" />
          <div className="absolute bottom-[10%] right-[10%] w-[25%] h-[50%] bg-primary rounded-full blur-[100px]" />
        </div>
        <div className="container mx-auto px-4 py-12 sm:py-20 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-accent/20 text-accent px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
              <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Vacante Disponible
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 leading-tight">
              {job.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-sm text-primary-foreground/70 mb-6 sm:mb-8">
              <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-accent" /> {job.location}</span>
              <span className="inline-flex items-center gap-1.5"><job.shiftIcon className="w-4 h-4 text-accent" /> {job.shift}</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-accent" /> {job.type}</span>
            </div>
            <a href="#aplicar">
              <Button size="lg" className="bg-accent hover:bg-gold-light text-foreground font-bold px-8 rounded-full">
                <ClipboardList className="w-5 h-5 mr-2" />
                Aplicar en 30 segundos
              </Button>
            </a>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
              <a href={whatsappHref} onClick={() => trackApply('whatsapp')} className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href={phoneHref} onClick={() => trackApply('call')} className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/30 px-4 py-2 font-semibold text-primary-foreground">
                <Phone className="w-4 h-4" /> {phoneLabel}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Apply form, right under the hero so ad visitors see it first */}
      <section id="aplicar" className="py-10 md:py-14 px-4 bg-muted/40 scroll-mt-4">
        <div className="container mx-auto max-w-md">
          <h2 className="text-2xl font-bold text-foreground mb-1 text-center">Aplique aquí</h2>
          <p className="text-muted-foreground text-center mb-6">Déjenos sus datos y le llamamos para la entrevista.</p>
          <JobApplyForm
            jobSlug={job.slug}
            jobTitle={`${job.title} (${job.shift}) – ${job.location}`}
            whatsappHref={whatsappHref}
            phoneHref={phoneHref}
            phoneLabel={phoneLabel}
            onApplied={trackApply}
          />
        </div>
      </section>

      {/* Description */}
      <section className="py-16 md:py-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Descripción del puesto</h2>
          <p className="text-muted-foreground text-base leading-relaxed">{job.description}</p>
        </div>
      </section>

      {/* Responsibilities */}
      <section className="py-16 md:py-20 px-4 bg-muted/40">
        <div className="container mx-auto max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-10 text-center">Responsabilidades</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {job.responsibilities.map((item) => (
              <div key={item.title} className="bg-card rounded-2xl p-6 border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="py-16 md:py-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Requisitos</h2>
          <ul className="space-y-4">
            {job.requirements.map((req) => (
              <li key={req} className="flex items-start gap-3 text-sm sm:text-base">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 px-4 bg-foreground text-primary-foreground text-center">
        <div className="container mx-auto max-w-2xl">
          <Briefcase className="w-14 h-14 text-accent mx-auto mb-6" />
          <h2 className="text-2xl md:text-3xl font-bold mb-4">¿Interesado en la posición?</h2>
          <p className="text-primary-foreground/70 mb-8">
            Llene la solicitud, escríbanos por WhatsApp o llámenos al {phoneLabel}, y le contactamos para coordinar una entrevista.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#aplicar">
              <Button size="lg" className="bg-accent hover:bg-gold-light text-foreground font-bold px-8 rounded-full w-full">
                <ClipboardList className="w-5 h-5 mr-2" />
                Aplicar Ahora
              </Button>
            </a>
            <a href={whatsappHref} onClick={() => trackApply('whatsapp')}>
              <Button size="lg" className="bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold px-8 rounded-full w-full">
                <MessageCircle className="w-5 h-5 mr-2" />
                WhatsApp
              </Button>
            </a>
            <a href={phoneHref} onClick={() => trackApply('call')}>
              <Button size="lg" variant="outline" className="rounded-full w-full text-foreground">
                <Phone className="w-5 h-5 mr-2" />
                Llamar
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-primary-foreground py-6 sm:py-8 border-t border-primary-foreground/10">
        <div className="container mx-auto px-4 text-center">
          <BonlifeLogo variant="light" className="text-2xl mx-auto mb-3" />
          <p className="text-primary-foreground/50 text-xs sm:text-sm">
            © {new Date().getFullYear()} Bonlife Oil — Empleos. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default JobDetail;
