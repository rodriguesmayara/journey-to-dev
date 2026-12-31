import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Instagram, KeyRound, Mail, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyRole } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import heroMusic from "@/assets/auth-soft.jpg";
import logoValentim from "@/assets/logo-ivem.png";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Instituto Valentim" },
      { name: "description", content: "Acesso ao painel do professor e ao painel de alunos." },
      { property: "og:title", content: "Entrar — Instituto Valentim" },
      {
        property: "og:description",
        content: "Acesso ao painel do professor e ao painel de alunos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type AuthMode = "login" | "request-link" | "set-password";

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    const search = window.location.search;
    if (
      hash.includes("type=recovery") ||
      hash.includes("type=invite") ||
      search.includes("definir-senha=1")
    ) {
      setMode("set-password");
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("set-password");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function redirectByRole() {
    const role = await getMyRole();
    if (role === "aluno") {
      nav({ to: "/aluno", replace: true });
      return;
    }
    if (role === "professor") {
      nav({ to: "/painel", replace: true });
      return;
    }
    await supabase.auth.signOut();
    toast.error("Este e-mail ainda não possui acesso ativo no Instituto.");
  }

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setBusy(false);
      toast.error("E-mail ou senha incorretos");
      return;
    }
    await redirectByRole();
    setBusy(false);
  }

  async function submitRequestLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      typeof window !== "undefined"
        ? { redirectTo: `${window.location.origin}/auth?definir-senha=1` }
        : undefined,
    );
    setBusy(false);
    if (error) {
      toast.error("Não foi possível enviar o link agora. Tente novamente.");
      return;
    }
    toast.success(
      "Se o seu e-mail estiver cadastrado pelo professor, enviaremos o link para criar ou redefinir sua senha.",
    );
    setMode("login");
  }

  async function submitSetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      toast.error("Não foi possível salvar a senha. Abra novamente o link do e-mail.");
      return;
    }
    toast.success("Senha definida com sucesso!");
    await redirectByRole();
    setBusy(false);
  }

  return (
    <div className="relative isolate min-h-svh bg-background">
      <img
        src={heroMusic}
        alt="Violão à luz suave da janela"
        width={1920}
        height={1088}
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[80%_center] lg:object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/60 via-background/20 to-transparent" />
      <div className="mx-auto flex min-h-svh max-w-6xl items-center justify-center px-5 py-10 lg:justify-start lg:px-16">
        {mode === "login" && (
          <form
            onSubmit={submitLogin}
            className="w-full max-w-sm space-y-5 rounded-2xl border border-border/60 bg-card/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center gap-3">
              <img
                src={logoValentim}
                alt="Logo Instituto Valentim"
                className="size-12"
                width={48}
                height={48}
              />
              <div>
                <h1 className="font-display text-xl font-bold">Instituto Valentim</h1>
                <p className="text-xs text-muted-foreground">Portal do Professor &amp; Alunos</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pw">Senha</Label>
              <Input
                id="pw"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={busy}
            >
              {busy ? "Entrando…" : "Entrar"}
            </Button>
            <button
              type="button"
              onClick={() => setMode("request-link")}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              <KeyRound className="size-3.5" />
              Primeiro acesso ou esqueci a senha
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Acesso exclusivo para professores e alunos cadastrados pelo Instituto.
            </p>
            <div className="flex flex-wrap justify-center gap-2 border-t pt-4">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-whatsapp hover:text-whatsapp"
              >
                <a
                  href="https://wa.me/5511966899665"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp do Instituto Valentim: (11) 96689-9665"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </a>
              </Button>
              <Button asChild variant="ghost" size="sm" className="text-accent hover:text-accent">
                <a
                  href="https://www.instagram.com/institutovalentimensinomusical/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram do Instituto Valentim"
                >
                  <Instagram className="size-4" />
                  Instagram
                </a>
              </Button>
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <a
                  href="mailto:institutovalentim@gmail.com"
                  aria-label="E-mail do Instituto Valentim: institutovalentim@gmail.com"
                >
                  <Mail className="size-4" />
                  institutovalentim@gmail.com
                </a>
              </Button>
            </div>
          </form>
        )}

        {mode === "request-link" && (
          <form
            onSubmit={submitRequestLink}
            className="w-full max-w-sm space-y-5 rounded-2xl border border-border/60 bg-card/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center gap-3">
              <img
                src={logoValentim}
                alt="Logo Instituto Valentim"
                className="size-12"
                width={48}
                height={48}
              />
              <div>
                <h1 className="font-display text-xl font-bold">Criar ou redefinir senha</h1>
                <p className="text-xs text-muted-foreground">
                  Informe o e-mail cadastrado pelo professor
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reset-email">E-mail</Label>
              <Input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={busy}
            >
              {busy ? "Enviando…" : "Enviar link no meu e-mail"}
            </Button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full text-center text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              Voltar para o login
            </button>
          </form>
        )}

        {mode === "set-password" && (
          <form
            onSubmit={submitSetPassword}
            className="w-full max-w-sm space-y-5 rounded-2xl border border-border/60 bg-card/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center gap-3">
              <img
                src={logoValentim}
                alt="Logo Instituto Valentim"
                className="size-12"
                width={48}
                height={48}
              />
              <div>
                <h1 className="font-display text-xl font-bold">Defina sua senha</h1>
                <p className="text-xs text-muted-foreground">
                  Escolha uma senha pessoal para acessar seu painel
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-pw">Nova senha (mín. 6 caracteres)</Label>
              <Input
                id="new-pw"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pw">Confirmar senha</Label>
              <Input
                id="confirm-pw"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={busy}
            >
              {busy ? "Salvando…" : "Salvar senha e entrar"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
