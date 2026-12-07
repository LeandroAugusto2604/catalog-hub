import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Props = {
  /** Nome do item compartilhado (aparece no assunto do e-mail e no app nativo) */
  title?: string;
  /** Frase de convite que acompanha o link */
  text?: string;
  /** Link absoluto. Por padrão usa o endereço da página atual */
  url?: string;
  /** Caminho dentro da loja (ex.: /produto/abc) resolvido no momento do clique */
  path?: string;
  /** Botão quadrado, só com o ícone (para cantos de card) */
  compact?: boolean;
  className?: string;
};

const DEFAULT_TEXT = "Olha o que encontrei na TudoTop&LarTech:";

export function ShareButton({ title, text, url, path, compact = false, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const link = () => {
    if (url) return url;
    if (typeof window === "undefined") return "";
    if (path) return `${window.location.origin}${path}`;
    return window.location.href;
  };

  const message = () => {
    const line = text ?? DEFAULT_TEXT;
    return `${line} ${link()}`.trim();
  };

  const copyLink = async () => {
    const href = link();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(href);
      } else {
        const ta = document.createElement("textarea");
        ta.value = href;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      toast.success("Link copiado!");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Não foi possível copiar o link");
    }
    setOpen(false);
  };

  const sendWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message())}`, "_blank");
    setOpen(false);
  };

  const sendEmail = () => {
    const subject = encodeURIComponent(title || "TudoTop&LarTech");
    const body = encodeURIComponent(`${text ?? DEFAULT_TEXT}\n\n${link()}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setOpen(false);
  };

  const openNative = async () => {
    try {
      await navigator.share({
        title: title || "TudoTop&LarTech",
        text: text ?? DEFAULT_TEXT,
        url: link(),
      });
      return true;
    } catch (err: unknown) {
      // a pessoa fechou a lista de apps de propósito
      if ((err as { name?: string })?.name === "AbortError") return true;
      return false;
    }
  };

  const handleClick = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      const done = await openNative();
      if (done) return;
    }
    setOpen((v) => !v);
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {compact ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Compartilhar"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
        >
          <Share2 className="h-4 w-4" />
        </button>
      ) : (
        <Button type="button" variant="outline" onClick={handleClick} className="w-full">
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-2 text-primary" /> Link copiado
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 mr-2" /> Compartilhar
            </>
          )}
        </Button>
      )}

      {open && (
        <div
          className="absolute right-0 top-full z-40 mt-2 w-52 rounded-xl border border-border bg-background p-1"
          style={{ boxShadow: "var(--shadow-elevated)" }}
        >
          <button
            type="button"
            onClick={copyLink}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Copy className="h-4 w-4 text-primary" />
            Copiar o link
          </button>
          <button
            type="button"
            onClick={sendWhatsApp}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
          >
            <MessageCircle className="h-4 w-4 text-primary" />
            Enviar no WhatsApp
          </button>
          <button
            type="button"
            onClick={sendEmail}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Mail className="h-4 w-4 text-primary" />
            Enviar por e-mail
          </button>
        </div>
      )}
    </div>
  );
}
