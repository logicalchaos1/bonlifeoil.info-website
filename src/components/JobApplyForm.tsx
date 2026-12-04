import { useState } from "react";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

// Short application form for job pages: saves to public.leads (anon insert is allowed by
// RLS), which triggers the notify-lead email to jeffrey@bonlifeoil.info.
type Props = {
  jobSlug: string;
  jobTitle: string;
  whatsappHref: string;
  phoneHref: string;
  phoneLabel: string;
  onApplied: (kind: "form" | "whatsapp" | "call") => void;
};

const EXPERIENCE = ["Sí, con freidoras o en cocina", "Un poco", "No, pero quiero aprender"];

const JobApplyForm = ({ jobSlug, jobTitle, whatsappHref, phoneHref, phoneLabel, onApplied }: Props) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState("");
  const [experience, setExperience] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const digits = phone.replace(/\D/g, "");
  const valid = name.trim().length >= 3 && digits.length >= 10 && zone.trim().length >= 2 && experience;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || status === "sending") return;
    setStatus("sending");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { error } = await supabase.from("leads").insert({
        name: name.trim(),
        phone: phone.trim(),
        source: `empleo:${jobSlug}`,
        message: `Solicitud de empleo: ${jobTitle}\nZona donde vive: ${zone.trim()}\nExperiencia: ${experience}`,
      });
      if (error) throw error;
      setStatus("done");
      onApplied("form");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
        <h3 className="text-xl font-bold text-foreground">¡Solicitud recibida, {name.trim().split(" ")[0]}!</h3>
        <p className="text-muted-foreground">Le llamaremos o escribiremos al {phone.trim()} para coordinar la entrevista.</p>
        <a href={whatsappHref} onClick={() => onApplied("whatsapp")} className="inline-block">
          <Button variant="outline" className="rounded-full"><MessageCircle className="w-4 h-4 mr-2" />Escribirnos por WhatsApp</Button>
        </a>
      </div>
    );
  }

  const field = "w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="apply-name" className="block text-sm font-semibold text-foreground mb-1">Nombre completo</label>
        <input id="apply-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
      </div>
      <div>
        <label htmlFor="apply-phone" className="block text-sm font-semibold text-foreground mb-1">Teléfono o WhatsApp</label>
        <input id="apply-phone" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="809 000 0000" required />
      </div>
      <div>
        <label htmlFor="apply-zone" className="block text-sm font-semibold text-foreground mb-1">¿En qué zona vive?</label>
        <input id="apply-zone" className={field} value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Bávaro, Verón, Friusa, Punta Cana…" required />
      </div>
      <fieldset>
        <legend className="block text-sm font-semibold text-foreground mb-2">¿Tiene experiencia en cocina o con freidoras?</legend>
        <div className="grid gap-2">
          {EXPERIENCE.map((o) => (
            <label key={o} className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer ${experience === o ? "border-primary bg-primary/5" : "border-border"}`}>
              <input type="radio" name="experience" value={o} checked={experience === o} onChange={() => setExperience(o)} className="accent-[hsl(var(--primary))]" />
              <span className="text-foreground">{o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {status === "error" && (
        <p className="text-sm text-red-600">No se pudo enviar. Por favor llámenos o escríbanos por WhatsApp al {phoneLabel}.</p>
      )}
      <Button type="submit" size="lg" disabled={!valid || status === "sending"} className="w-full rounded-full font-bold text-base py-6">
        {status === "sending" ? "Enviando…" : "Enviar solicitud"}
      </Button>
      <div className="grid grid-cols-2 gap-3">
        <a href={whatsappHref} onClick={() => onApplied("whatsapp")}>
          <Button type="button" variant="outline" className="w-full rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white border-0">
            <MessageCircle className="w-4 h-4 mr-2" />WhatsApp
          </Button>
        </a>
        <a href={phoneHref} onClick={() => onApplied("call")}>
          <Button type="button" variant="outline" className="w-full rounded-full"><Phone className="w-4 h-4 mr-2" />Llamar</Button>
        </a>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        O llámenos / escríbanos al <a href={phoneHref} className="font-semibold text-foreground underline" onClick={() => onApplied("call")}>{phoneLabel}</a>
      </p>
    </form>
  );
};

export default JobApplyForm;
