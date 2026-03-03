import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Sparkles, Mail, Lock, Eye, EyeOff, User, ArrowRight, Loader2, Check } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useAuth } from "../../lib/auth-context";
import { isSupabaseConfigured } from "../../lib/supabase";
import { motion } from "motion/react";

const passwordRules = [
  { label: "Pelo menos 6 caracteres", test: (p: string) => p.length >= 6 },
  { label: "Contem uma letra maiuscula", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Contem um numero", test: (p: string) => /[0-9]/.test(p) },
];

export function SignupPage() {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agreed) {
      setError("Voce precisa aceitar os termos para continuar");
      return;
    }

    setLoading(true);
    const result = await signUp(email, password, name);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate("/onboarding", { replace: true });
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    setGoogleLoading(false);

    if (result.error) {
      setError(result.error);
    } else if (!isSupabaseConfigured) {
      navigate("/onboarding", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-foreground overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-emerald-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-blue-500/15 blur-[120px]" />
          <div className="absolute bottom-1/3 right-1/3 w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[80px]" />
        </div>

        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />

        <div className="relative z-10 flex flex-col justify-between p-12 text-background w-full">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-background/10 backdrop-blur-sm border border-background/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-background" />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>ReplyPilot</span>
          </div>

          <div className="max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h1 style={{ fontSize: "2.5rem", fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em" }} className="mb-6">
                Comece gratis em menos de 5 minutos
              </h1>
              <p style={{ fontSize: "1.0625rem", lineHeight: 1.7 }} className="opacity-70 mb-8">
                Crie sua conta, conecte seu Google Business Profile e deixe a IA cuidar do resto.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-4"
            >
              {[
                "50 respostas gratis por mes",
                "Sem cartao de credito",
                "Setup em minutos, nao em horas",
                "Cancele quando quiser"
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-background/15 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span style={{ fontSize: "0.9375rem" }} className="opacity-80">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <p style={{ fontSize: "0.75rem" }} className="opacity-40">
            2026 ReplyPilot. Todos os direitos reservados.
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-background" />
            </div>
            <span style={{ fontSize: "1.125rem", fontWeight: 700 }}>ReplyPilot</span>
          </div>

          <div className="mb-8">
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Criar sua conta
            </h2>
            <p className="text-muted-foreground mt-2" style={{ fontSize: "0.9375rem" }}>
              Comece a responder reviews com IA agora
            </p>
          </div>

          {/* Google OAuth */}
          <Button
            variant="outline"
            className="w-full h-11 gap-3 mb-6"
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            <span style={{ fontSize: "0.875rem" }}>Cadastrar com Google</span>
          </Button>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>ou cadastre com email</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg"
              >
                <p className="text-destructive" style={{ fontSize: "0.8125rem" }}>{error}</p>
              </motion.div>
            )}

            <div className="space-y-1.5">
              <label className="text-foreground" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Nome completo</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Dr. Paulo Mendes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 h-11"
                  required
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-foreground" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-foreground" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-11"
                  required
                  autoComplete="new-password"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength indicators */}
              {password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-1.5 pt-1"
                >
                  {passwordRules.map((rule) => {
                    const passed = rule.test(password);
                    return (
                      <div key={rule.label} className="flex items-center gap-2">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${passed ? "bg-green-500/20" : "bg-muted"}`}>
                          {passed && <Check className="w-2.5 h-2.5 text-green-500" />}
                        </div>
                        <span className={`${passed ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}`} style={{ fontSize: "0.75rem" }}>
                          {rule.label}
                        </span>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAgreed(!agreed)}
                className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${
                  agreed ? "bg-primary border-primary" : "border-border hover:border-foreground/50"
                }`}
              >
                {agreed && <Check className="w-3 h-3 text-primary-foreground" />}
              </button>
              <span className="text-muted-foreground" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                Eu concordo com os{" "}
                <button type="button" className="text-foreground hover:underline" style={{ fontWeight: 500 }}>Termos de Servico</button>
                {" "}e a{" "}
                <button type="button" className="text-foreground hover:underline" style={{ fontWeight: 500 }}>Politica de Privacidade</button>
              </span>
            </div>

            <Button type="submit" className="w-full h-11 gap-2" disabled={loading}>
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span style={{ fontSize: "0.875rem" }}>Criar conta gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center mt-6 text-muted-foreground" style={{ fontSize: "0.875rem" }}>
            Ja tem uma conta?{" "}
            <Link to="/login" className="text-foreground hover:underline" style={{ fontWeight: 500 }}>
              Fazer login
            </Link>
          </p>

          <p className="text-center mt-8 text-muted-foreground" style={{ fontSize: "0.75rem" }}>
            <Link to="/site" className="hover:text-foreground transition-colors">
              Voltar para o site
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
