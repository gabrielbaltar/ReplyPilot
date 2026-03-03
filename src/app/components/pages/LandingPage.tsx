import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Sparkles, Star, Zap, BarChart3, MessageSquare, Clock, ArrowRight,
  Check, ChevronDown, Menu, X, Play, Globe, Bot, Mic2, TrendingUp,
  Users, Building2, CreditCard, Sun, Moon, Monitor
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { useTheme } from "../../lib/theme-context";
import { useAuth } from "../../lib/auth-context";
import { motion } from "motion/react";
import { ImageWithFallback } from "../figma/ImageWithFallback";

const testimonials = [
  {
    name: "Dra. Camila Mendes",
    role: "Diretora - Clinica Saude Plena",
    avatar: "https://images.unsplash.com/photo-1676552055618-22ec8cde399a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21hbiUyMGRvY3RvciUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0JTIwc21pbGluZ3xlbnwxfHx8fDE3NzI0ODI0NjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    text: "O ReplyPilot transformou nossa gestao de reviews. Antes demorávamos horas respondendo um a um, agora em minutos temos respostas profissionais e no tom da nossa marca.",
    rating: 5,
    metric: "Tempo de resposta caiu 87%"
  },
  {
    name: "Ricardo Alves",
    role: "Proprietario - Restaurante Sabor & Arte",
    avatar: "https://images.unsplash.com/photo-1764711274301-dcd9c97db41c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW4lMjBidXNpbmVzcyUyMG93bmVyJTIwcmVzdGF1cmFudCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MjQ4MjQ2NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    text: "Com 3 unidades e centenas de reviews por mes, era impossivel manter a qualidade. O ReplyPilot entende nosso tom leve e profissional perfeitamente.",
    rating: 5,
    metric: "Nota media subiu de 4.1 para 4.7"
  },
  {
    name: "Ana Beatriz Costa",
    role: "Gerente - Studio Belle Hair",
    avatar: "https://images.unsplash.com/photo-1600696444233-20accba67df3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYXRpbmElMjB3b21hbiUyMGVudHJlcHJlbmV1ciUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MjQ4MjQ2NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    text: "A funcao de Brand Voice e incrivel! Cada resposta soa exatamente como se eu tivesse escrito. Nossos clientes ate comentam sobre o atendimento nas respostas.",
    rating: 5,
    metric: "100% dos reviews respondidos"
  }
];

const features = [
  {
    icon: Bot,
    title: "Respostas com IA",
    description: "Gere respostas personalizadas para cada review usando inteligencia artificial avancada que entende contexto e sentimento.",
    color: "from-blue-500 to-indigo-600"
  },
  {
    icon: Mic2,
    title: "Brand Voice",
    description: "Configure o tom, formalidade e personalidade da sua marca. Cada resposta soa autenticamente como voce escreveria.",
    color: "from-purple-500 to-pink-600"
  },
  {
    icon: Zap,
    title: "Automacao Inteligente",
    description: "Reviews positivas (4-5 estrelas) respondidas automaticamente. Negativas exigem sua aprovacao para seguranca total.",
    color: "from-amber-500 to-orange-600"
  },
  {
    icon: BarChart3,
    title: "Analytics Avancado",
    description: "Dashboard com insights de sentimento, temas recorrentes, tendencias e metricas de performance em tempo real.",
    color: "from-emerald-500 to-teal-600"
  },
  {
    icon: Globe,
    title: "Multi-canal",
    description: "Google Business Profile, iFood, Google Play Store e mais. Gerencie todos os seus canais em um unico lugar.",
    color: "from-cyan-500 to-blue-600"
  },
  {
    icon: Building2,
    title: "Multi-unidade",
    description: "Gerencie todas as unidades do seu negocio com regras independentes, Brand Voice por unidade e relatorios consolidados.",
    color: "from-rose-500 to-red-600"
  }
];

const plans = [
  {
    name: "Free",
    price: "R$ 0",
    period: "/mes",
    description: "Ideal para comecar e testar o produto",
    features: [
      "50 respostas/mes",
      "1 canal (Google)",
      "1 unidade",
      "Brand Voice basico",
      "Dashboard simples",
      "Suporte por email"
    ],
    cta: "Comecar gratis",
    popular: false,
    gradient: "from-gray-100 to-gray-50 dark:from-[#141416] dark:to-[#101012]"
  },
  {
    name: "Pro",
    price: "R$ 97",
    period: "/mes",
    description: "Para negocios em crescimento",
    features: [
      "500 respostas/mes",
      "3 canais",
      "5 unidades",
      "Brand Voice avancado",
      "Automacao inteligente",
      "Analytics completo",
      "Respostas A/B/C",
      "Suporte prioritario"
    ],
    cta: "Comecar teste gratis",
    popular: true,
    gradient: "from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20"
  },
  {
    name: "Business",
    price: "R$ 297",
    period: "/mes",
    description: "Para redes e franquias",
    features: [
      "Respostas ilimitadas",
      "Todos os canais",
      "Unidades ilimitadas",
      "API & Webhooks",
      "White-label",
      "Audit Logs",
      "SSO (SAML)",
      "Gerente de conta dedicado"
    ],
    cta: "Falar com vendas",
    popular: false,
    gradient: "from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20"
  }
];

const stats = [
  { value: "2.4M+", label: "Reviews respondidos" },
  { value: "4,800+", label: "Negocios ativos" },
  { value: "4.7", label: "Nota media dos clientes", suffix: "/5" },
  { value: "87%", label: "Reducao no tempo de resposta" }
];

const howItWorks = [
  {
    step: "01",
    title: "Conecte seus canais",
    description: "Vincule seu Google Business Profile em menos de 2 minutos. Sem configuracao complexa.",
    icon: Globe
  },
  {
    step: "02",
    title: "Configure sua voz",
    description: "Defina o tom da marca, nivel de formalidade e regras de automacao para cada tipo de review.",
    icon: Mic2
  },
  {
    step: "03",
    title: "Responda com IA",
    description: "Revise, edite e publique respostas geradas pela IA ou deixe no automatico para reviews positivos.",
    icon: Sparkles
  }
];

const faqs = [
  {
    q: "O ReplyPilot funciona com quais plataformas?",
    a: "Atualmente integramos com Google Business Profile (Google Maps). Em breve: iFood, Google Play Store, TripAdvisor e mais."
  },
  {
    q: "A IA vai responder automaticamente sem minha aprovacao?",
    a: "Voce tem controle total. Por padrao, apenas reviews de 4-5 estrelas podem ser auto-publicados. Reviews negativos sempre exigem sua aprovacao."
  },
  {
    q: "Posso personalizar o tom das respostas?",
    a: "Sim! O Brand Voice permite configurar tom (profissional, leve, premium), nivel de formalidade, uso de emojis, assinatura e mais."
  },
  {
    q: "Quanto tempo leva para configurar?",
    a: "Menos de 5 minutos. Conecte sua conta Google, escolha suas unidades, configure o Brand Voice e pronto."
  },
  {
    q: "Posso cancelar a qualquer momento?",
    a: "Sim, sem contrato. Cancele quando quiser e seu plano permanece ativo ate o fim do periodo pago."
  },
  {
    q: "Os dados dos meus clientes estao seguros?",
    a: "Absolutamente. Usamos criptografia de ponta a ponta, servidores seguros e estamos em conformidade com a LGPD."
  }
];

const logos = ["Clinica Saude Plena", "Studio Belle", "Restaurante Sabor", "Academia Forma", "Salao Elegance", "Pet Care Plus"];

export function LandingPage() {
  const navigate = useNavigate();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const primaryCtaPath = user ? "/app" : "/signup";
  const secondaryCtaPath = user ? "/app" : "/login";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? "bg-background/80 backdrop-blur-xl border-b border-border shadow-sm" 
          : "bg-transparent"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-background" />
              </div>
              <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>ReplyPilot</span>
            </div>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-8">
              {[
                { label: "Recursos", id: "features" },
                { label: "Como funciona", id: "how-it-works" },
                { label: "Precos", id: "pricing" },
                { label: "Depoimentos", id: "testimonials" },
                { label: "FAQ", id: "faq" }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  style={{ fontSize: "0.875rem" }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={() => {
                  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
                  setTheme(next);
                }}
                className="p-2 rounded-lg hover:bg-accent transition-colors"
              >
                {theme === "dark" ? <Moon className="w-4 h-4" /> : theme === "system" ? <Monitor className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              <Button variant="ghost" onClick={() => navigate(secondaryCtaPath)}>
                <span style={{ fontSize: "0.875rem" }}>Login</span>
              </Button>
              <Button onClick={() => navigate(primaryCtaPath)} className="gap-1.5">
                <span style={{ fontSize: "0.875rem" }}>Comecar gratis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Mobile menu button */}
            <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-background border-b border-border px-4 pb-4"
          >
            {["features", "how-it-works", "pricing", "testimonials", "faq"].map((id) => (
              <button
                key={id}
                onClick={() => scrollToSection(id)}
                className="block w-full text-left py-3 text-muted-foreground hover:text-foreground transition-colors capitalize"
                style={{ fontSize: "0.875rem" }}
              >
                {id.replace("-", " ")}
              </button>
            ))}
            <div className="flex gap-2 pt-3 border-t border-border mt-3">
              <Button variant="outline" className="flex-1" onClick={() => navigate(secondaryCtaPath)}>Login</Button>
              <Button className="flex-1" onClick={() => navigate(primaryCtaPath)}>{user ? "Entrar no app" : "Comecar gratis"}</Button>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background gradient effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full bg-purple-500/8 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-indigo-500/5 blur-[100px]" />
        </div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(128,128,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(128,128,128,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="secondary" className="mb-6 px-4 py-1.5 gap-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span style={{ fontSize: "0.8125rem" }}>Respostas com IA para reviews de clientes</span>
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-6"
              style={{ fontSize: "clamp(2.25rem, 5vw, 4rem)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.02em" }}
            >
              Responda cada review{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                com a voz da sua marca
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-muted-foreground max-w-2xl mx-auto mb-10"
              style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)", lineHeight: 1.6 }}
            >
              O ReplyPilot usa inteligencia artificial para gerar respostas personalizadas 
              para reviews do Google, iFood e mais. Automatize o que e rotina, 
              controle o que importa.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 justify-center mb-6"
            >
              <Button size="lg" onClick={() => navigate(primaryCtaPath)} className="gap-2 px-8 h-12">
                <span style={{ fontSize: "1rem" }}>Comecar gratis</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => scrollToSection("how-it-works")} className="gap-2 px-8 h-12">
                <Play className="w-4 h-4" />
                <span style={{ fontSize: "1rem" }}>Como funciona</span>
              </Button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-muted-foreground"
              style={{ fontSize: "0.8125rem" }}
            >
              Gratis para sempre com 50 respostas/mes. Sem cartao de credito.
            </motion.p>
          </div>

          {/* Hero Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-16 max-w-5xl mx-auto"
          >
            <div className="rounded-xl border border-border bg-card shadow-2xl shadow-black/10 dark:shadow-black/40 overflow-hidden">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="bg-background rounded-md px-4 py-1 border border-border" style={{ fontSize: "0.75rem" }}>
                    app.replypilot.com.br
                  </div>
                </div>
              </div>
              {/* Dashboard mockup */}
              <div className="p-6 bg-background">
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Reviews no periodo", value: "247", icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10" },
                    { label: "Respondidos", value: "94%", icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
                    { label: "Tempo medio", value: "2.4h", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
                    { label: "Nota media", value: "4.7", icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10" }
                  ].map((stat) => (
                    <div key={stat.label} className="hidden sm:block bg-card border border-border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                          <stat.icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                      </div>
                      <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>{stat.value}</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{stat.label}</p>
                    </div>
                  ))}
                </div>
                {/* Mock review items */}
                <div className="space-y-3">
                  {[
                    { author: "Maria S.", rating: 5, text: "Excelente atendimento! A Dra. Ana foi muito atenciosa...", status: "Publicado", statusColor: "text-green-500 bg-green-500/10" },
                    { author: "Joao P.", rating: 2, text: "Esperei mais de 2 horas. Recepcao desorganizada...", status: "Aguardando", statusColor: "text-amber-500 bg-amber-500/10" },
                    { author: "Ana O.", rating: 4, text: "Bom atendimento no geral. Consultorio limpo...", status: "Rascunho", statusColor: "text-blue-500 bg-blue-500/10" },
                  ].map((review) => (
                    <div key={review.author} className="flex items-center gap-4 p-3 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-muted"}`} />
                        ))}
                      </div>
                      <span style={{ fontSize: "0.8125rem", fontWeight: 500 }} className="w-20 shrink-0">{review.author}</span>
                      <span className="text-muted-foreground flex-1 truncate" style={{ fontSize: "0.8125rem" }}>{review.text}</span>
                      <Badge variant="secondary" className={`shrink-0 ${review.statusColor}`} style={{ fontSize: "0.6875rem" }}>{review.status}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof Stats */}
      <section className="py-16 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-foreground" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700 }}>
                  {stat.value}{stat.suffix && <span className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>{stat.suffix}</span>}
                </p>
                <p className="text-muted-foreground mt-1" style={{ fontSize: "0.875rem" }}>{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 opacity-40">
            {logos.map((name) => (
              <span key={name} className="text-muted-foreground" style={{ fontSize: "0.875rem", fontWeight: 600, letterSpacing: "0.05em" }}>
                {name.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
              <Zap className="w-3 h-3 text-amber-500" />
              <span style={{ fontSize: "0.8125rem" }}>Recursos</span>
            </Badge>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Tudo que voce precisa para dominar seus reviews
            </h2>
            <p className="text-muted-foreground mt-4" style={{ fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Uma plataforma completa para transformar reviews em oportunidades de crescimento para o seu negocio.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <Card className="h-full group hover:shadow-lg transition-all duration-300 hover:border-border/80 border-border bg-card">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 style={{ fontSize: "1.125rem", fontWeight: 600 }} className="mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground" style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-muted/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
              <Play className="w-3 h-3 text-green-500" />
              <span style={{ fontSize: "0.8125rem" }}>Como funciona</span>
            </Badge>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Comece a responder em 3 passos simples
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {howItWorks.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.15 }}
                className="relative text-center"
              >
                {i < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-[80%] border-t-2 border-dashed border-border" />
                )}
                <div className="w-24 h-24 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-center mx-auto mb-6 relative">
                  <step.icon className="w-10 h-10 text-foreground" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                    {step.step}
                  </div>
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 600 }} className="mb-3">{step.title}</h3>
                <p className="text-muted-foreground max-w-xs mx-auto" style={{ fontSize: "0.9375rem", lineHeight: 1.6 }}>{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Demo Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
                <Sparkles className="w-3 h-3 text-purple-500" />
                <span style={{ fontSize: "0.8125rem" }}>IA em acao</span>
              </Badge>
              <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }} className="mb-6">
                Veja como a IA transforma cada review em uma resposta perfeita
              </h2>
              <p className="text-muted-foreground mb-8" style={{ fontSize: "1.0625rem", lineHeight: 1.6 }}>
                A inteligencia artificial do ReplyPilot analisa o sentimento, identifica temas-chave 
                e gera respostas no tom exato da sua marca.
              </p>
              <div className="space-y-4">
                {[
                  "Analise de sentimento automatica",
                  "Deteccao de temas e assuntos",
                  "3 variacoes de resposta (A/B/C)",
                  "Tom adaptado ao Brand Voice",
                  "Nivel de risco calculado"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-green-500" />
                    </div>
                    <span style={{ fontSize: "0.9375rem" }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Response demo card */}
            <div className="space-y-4">
              {/* Original review */}
              <Card className="border-border bg-card">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                      <span className="text-red-500" style={{ fontSize: "0.75rem", fontWeight: 600 }}>JS</span>
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>Joao Santos</p>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} className={`w-3 h-3 ${i <= 1 ? "text-yellow-400 fill-yellow-400" : "text-muted"}`} />
                        ))}
                      </div>
                    </div>
                    <Badge variant="secondary" className="ml-auto text-red-500 bg-red-500/10" style={{ fontSize: "0.6875rem" }}>Negativo</Badge>
                  </div>
                  <p className="text-muted-foreground" style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>
                    "Pessimo! Esperei mais de 2 horas para ser atendido. Recepcao desorganizada e ar condicionado quebrado."
                  </p>
                </CardContent>
              </Card>

              {/* Arrow */}
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <div className="w-8 h-[1px] bg-border" />
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span style={{ fontSize: "0.75rem" }}>IA gerando resposta...</span>
                <div className="w-8 h-[1px] bg-border" />
              </div>

              {/* AI Response */}
              <Card className="border-blue-500/30 bg-blue-500/5 dark:bg-blue-500/5">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-md bg-foreground flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-background" />
                    </div>
                    <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Resposta gerada pela IA</span>
                    <Badge variant="secondary" className="ml-auto" style={{ fontSize: "0.625rem" }}>Opcao A</Badge>
                  </div>
                  <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--foreground)" }}>
                    "Joao, agradecemos por compartilhar sua experiencia e lamentamos profundamente 
                    pela espera prolongada e desconforto. Ja estamos revisando nossos processos de 
                    agendamento e a manutencao do ar condicionado esta em andamento. Gostaramos de 
                    conversar para garantir que sua proxima visita seja excelente. 
                    -- Equipe Saude Plena"
                  </p>
                  <div className="flex gap-2 mt-4">
                    <Badge variant="secondary" style={{ fontSize: "0.6875rem" }}>Tom: Profissional</Badge>
                    <Badge variant="secondary" style={{ fontSize: "0.6875rem" }}>Risco: Alto</Badge>
                    <Badge variant="secondary" style={{ fontSize: "0.6875rem" }}>Requer aprovacao</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-muted/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
              <CreditCard className="w-3 h-3 text-emerald-500" />
              <span style={{ fontSize: "0.8125rem" }}>Precos</span>
            </Badge>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Planos simples e transparentes
            </h2>
            <p className="text-muted-foreground mt-4" style={{ fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Comece gratis e escale conforme seu negocio cresce. Sem surpresas.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className={`relative h-full ${plan.popular ? "border-blue-500 shadow-lg shadow-blue-500/10" : "border-border"} bg-gradient-to-b ${plan.gradient}`}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-blue-600 text-white px-3" style={{ fontSize: "0.75rem" }}>Mais popular</Badge>
                    </div>
                  )}
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="mb-6">
                      <h3 style={{ fontSize: "1.25rem", fontWeight: 600 }} className="mb-1">{plan.name}</h3>
                      <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>{plan.description}</p>
                    </div>
                    <div className="mb-6">
                      <span style={{ fontSize: "2.5rem", fontWeight: 700 }}>{plan.price}</span>
                      <span className="text-muted-foreground" style={{ fontSize: "0.9375rem" }}>{plan.period}</span>
                    </div>
                    <div className="space-y-3 mb-8 flex-1">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                          <span style={{ fontSize: "0.875rem" }}>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Button
                      className={`w-full ${plan.popular ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}`}
                      variant={plan.popular ? "default" : "outline"}
                      size="lg"
                      onClick={() => navigate(primaryCtaPath)}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
              <Users className="w-3 h-3 text-pink-500" />
              <span style={{ fontSize: "0.8125rem" }}>Depoimentos</span>
            </Badge>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Quem usa, recomenda
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="h-full border-border bg-card">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>
                    <p className="text-foreground flex-1 mb-6" style={{ fontSize: "0.9375rem", lineHeight: 1.7 }}>
                      "{t.text}"
                    </p>
                    <div className="bg-green-500/10 rounded-lg px-3 py-2 mb-5">
                      <p className="text-green-600 dark:text-green-400" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                        {t.metric}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-border">
                      <ImageWithFallback
                        src={t.avatar}
                        alt={t.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{t.name}</p>
                        <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{t.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-muted/30 border-y border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1 gap-1.5">
              <MessageSquare className="w-3 h-3 text-blue-500" />
              <span style={{ fontSize: "0.8125rem" }}>FAQ</span>
            </Badge>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Perguntas frequentes
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-border rounded-xl overflow-hidden bg-card">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-muted/30 transition-colors"
                >
                  <span style={{ fontSize: "0.9375rem", fontWeight: 500 }}>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 ml-4 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.2 }}
                    className="px-5 pb-5"
                  >
                    <p className="text-muted-foreground" style={{ fontSize: "0.9375rem", lineHeight: 1.6 }}>{faq.a}</p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/8 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/8 blur-[120px]" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)", fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em" }} className="mb-6">
              Pronto para transformar seus reviews em crescimento?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-10" style={{ fontSize: "1.125rem", lineHeight: 1.6 }}>
              Junte-se a mais de 4.800 negocios que ja usam o ReplyPilot para responder reviews de forma inteligente e profissional.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" onClick={() => navigate(primaryCtaPath)} className="gap-2 px-10 h-14">
                <span style={{ fontSize: "1.0625rem" }}>Comecar gratis agora</span>
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-muted-foreground mt-4" style={{ fontSize: "0.8125rem" }}>
              50 respostas gratis por mes. Sem cartao. Sem compromisso.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-background" />
                </div>
                <span style={{ fontSize: "1.125rem", fontWeight: 700 }}>ReplyPilot</span>
              </div>
              <p className="text-muted-foreground" style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>
                Respostas inteligentes para reviews de clientes. Feito com amor no Brasil.
              </p>
            </div>
            {[
              {
                title: "Produto",
                links: ["Recursos", "Precos", "Integrações", "Changelog", "Roadmap"]
              },
              {
                title: "Empresa",
                links: ["Sobre", "Blog", "Carreiras", "Contato", "Parceiros"]
              },
              {
                title: "Legal",
                links: ["Privacidade", "Termos", "LGPD", "Cookies", "SLA"]
              }
            ].map((col) => (
              <div key={col.title}>
                <p style={{ fontSize: "0.8125rem", fontWeight: 600 }} className="mb-4">{col.title}</p>
                <div className="space-y-2.5">
                  {col.links.map((link) => (
                    <button key={link} className="block text-muted-foreground hover:text-foreground transition-colors" style={{ fontSize: "0.8125rem" }}>
                      {link}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
              2026 ReplyPilot. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
              >
                {resolvedTheme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
