import { useState } from "react";
import { Link } from "react-router";
import { Sparkles, Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useAuth } from "../../lib/auth-context";
import { motion } from "motion/react";

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await sendPasswordReset(email);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-9 h-9 rounded-lg bg-foreground flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-background" />
          </div>
          <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>ReplyPilot</span>
        </div>

        {sent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em" }} className="mb-3">
              Email enviado!
            </h2>
            <p className="text-muted-foreground mb-2" style={{ fontSize: "0.9375rem", lineHeight: 1.6 }}>
              Enviamos um link de recuperacao para:
            </p>
            <p className="text-foreground mb-6" style={{ fontSize: "0.9375rem", fontWeight: 600 }}>
              {email}
            </p>
            <p className="text-muted-foreground mb-8" style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>
              Verifique sua caixa de entrada e clique no link para redefinir sua senha. 
              O link expira em 1 hora.
            </p>

            <div className="space-y-3">
              <Button variant="outline" className="w-full h-11" onClick={() => { setSent(false); setEmail(""); }}>
                Enviar novamente
              </Button>
              <Link to="/login" className="block">
                <Button variant="ghost" className="w-full h-11 gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span style={{ fontSize: "0.875rem" }}>Voltar para o login</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            <div className="text-center mb-8">
              <h2 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
                Recuperar senha
              </h2>
              <p className="text-muted-foreground mt-2" style={{ fontSize: "0.9375rem", lineHeight: 1.6 }}>
                Informe seu email e enviaremos um link para redefinir sua senha
              </p>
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
                    autoFocus
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-11 gap-2" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span style={{ fontSize: "0.875rem" }}>Enviar link de recuperacao</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>

            <Link to="/login" className="block mt-6">
              <Button variant="ghost" className="w-full h-11 gap-2 text-muted-foreground">
                <ArrowLeft className="w-4 h-4" />
                <span style={{ fontSize: "0.875rem" }}>Voltar para o login</span>
              </Button>
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}
