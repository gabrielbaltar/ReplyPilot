import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Sparkles, ArrowRight, ArrowLeft, Check, MapPin, Shield, Mic2,
  RefreshCw, CheckCircle2, Star, MessageSquare, Zap, BarChart3
} from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import { Slider } from "../ui/slider";
import { Input } from "../ui/input";
import { Progress } from "../ui/progress";
import { Checkbox } from "../ui/checkbox";
import { onboardingDb } from "../../lib/database";
import { motion } from "motion/react";

const TOTAL_STEPS = 6;

const availableUnits = [
  { id: "u1", name: "Clinica Saude Plena - Centro", address: "Rua Augusta, 1200 - Centro, Sao Paulo", reviews: 142 },
  { id: "u2", name: "Clinica Saude Plena - Jardins", address: "Al. Santos, 800 - Jardins, Sao Paulo", reviews: 98 },
  { id: "u3", name: "Clinica Saude Plena - Moema", address: "Av. Ibirapuera, 2500 - Moema, Sao Paulo", reviews: 67 },
  { id: "u4", name: "Clinica Saude Plena - Pinheiros", address: "Rua dos Pinheiros, 300 - Pinheiros, Sao Paulo", reviews: 45 },
  { id: "u5", name: "Clinica Saude Plena - Itaim", address: "Rua Joaquim Floriano, 1000 - Itaim, Sao Paulo", reviews: 31 },
];

const tones = [
  { value: "profissional", label: "Profissional", desc: "Serio, confiavel e direto", emoji: "💼" },
  { value: "leve", label: "Leve", desc: "Amigavel e acessivel", emoji: "😊" },
  { value: "premium", label: "Premium", desc: "Sofisticado e exclusivo", emoji: "✨" },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [selectedUnits, setSelectedUnits] = useState<Set<string>>(new Set());
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [autoPublishMinStars, setAutoPublishMinStars] = useState(4);
  const [approvalMaxStars, setApprovalMaxStars] = useState(3);
  const [tone, setTone] = useState("profissional");
  const [formality, setFormality] = useState([3]);
  const [emojiLevel, setEmojiLevel] = useState([1]);
  const [signature, setSignature] = useState("-- Equipe {CLINICA}");
  const [ctaLink, setCtaLink] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  useEffect(() => {
    if (onboardingDb.isCompleted()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const handleConnectGoogle = () => {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setGoogleConnected(true);
    }, 2000);
  };

  const handleToggleUnit = (id: string) => {
    const next = new Set(selectedUnits);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedUnits(next);
  };

  const handleFirstSync = () => {
    setSyncing(true);
    setSyncProgress(0);
    const interval = setInterval(() => {
      setSyncProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setSyncing(false);
          setSyncDone(true);
          return 100;
        }
        return p + Math.random() * 15 + 5;
      });
    }, 400);
  };

  const handleComplete = async () => {
    await onboardingDb.markComplete();
    navigate("/", { replace: true });
  };

  const canProceed = () => {
    switch (step) {
      case 0: return true;
      case 1: return googleConnected;
      case 2: return selectedUnits.size > 0;
      case 3: return true;
      case 4: return true;
      case 5: return syncDone;
      default: return false;
    }
  };

  const progressPercent = Math.round(((step + 1) / TOTAL_STEPS) * 100);

  const renderStep = () => {
    switch (step) {
      // ---- STEP 0: Welcome ----
      case 0:
        return (
          <motion.div
            key="step0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center max-w-lg mx-auto"
          >
            <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="mb-3">Bem-vindo ao ReplyPilot</h1>
            <p className="text-muted-foreground mb-8" style={{ fontSize: "1.0625rem" }}>
              Responda reviews com IA de forma profissional, rapida e segura. Conecte seu Google Business Profile e comece em minutos.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mb-8 text-left">
              {[
                { icon: MessageSquare, title: "Respostas com IA", desc: "Gere respostas personalizadas em segundos" },
                { icon: Zap, title: "Automacao segura", desc: "Auto-publique 4-5 estrelas, revise 1-3 estrelas" },
                { icon: BarChart3, title: "Insights", desc: "Entenda o sentimento dos seus clientes" },
              ].map((item) => (
                <Card key={item.title}>
                  <CardContent className="p-4">
                    <item.icon className="w-8 h-8 text-primary mb-2" />
                    <p style={{ fontWeight: 600, fontSize: "0.875rem" }}>{item.title}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button size="lg" className="gap-2 px-8" onClick={() => setStep(1)}>
              Conectar Google <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="text-muted-foreground mt-4" style={{ fontSize: "0.75rem" }}>
              Plano Free: 1 unidade, 50 respostas/mes. Sem cartao de credito.
            </p>
          </motion.div>
        );

      // ---- STEP 1: OAuth Google ----
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto"
          >
            <h2 className="mb-2">Conectar Google Business Profile</h2>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "0.875rem" }}>
              Conecte sua conta do Google para sincronizar reviews automaticamente.
            </p>

            {!googleConnected ? (
              <Card className="border-2 border-dashed">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <span style={{ fontSize: "2rem", fontWeight: 700 }} className="text-blue-500">G</span>
                  </div>
                  <p style={{ fontWeight: 500 }} className="mb-2">Google Business Profile</p>
                  <p className="text-muted-foreground mb-4" style={{ fontSize: "0.8125rem" }}>
                    Permite acesso somente leitura aos reviews e resposta em nome do negocio.
                  </p>
                  <Button
                    className="gap-2 w-full"
                    onClick={handleConnectGoogle}
                    disabled={connecting}
                  >
                    {connecting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Conectando...
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4" /> Conectar com Google
                      </>
                    )}
                  </Button>
                  <div className="flex items-center gap-2 justify-center mt-3">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>Conexao segura via OAuth 2.0</span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-green-200 bg-green-50/50">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <p style={{ fontWeight: 600 }} className="text-green-800 mb-1">Google conectado com sucesso!</p>
                  <p className="text-green-700" style={{ fontSize: "0.8125rem" }}>
                    Encontramos 5 unidades vinculadas a sua conta.
                  </p>
                </CardContent>
              </Card>
            )}
          </motion.div>
        );

      // ---- STEP 2: Select Units ----
      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-lg mx-auto"
          >
            <h2 className="mb-2">Selecionar unidades</h2>
            <p className="text-muted-foreground mb-1" style={{ fontSize: "0.875rem" }}>
              Escolha quais unidades/locais deseja monitorar.
            </p>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "0.75rem" }}>
              Plano Free: 1 unidade. <button className="text-primary underline" onClick={() => navigate("/billing")}>Fazer upgrade</button> para mais.
            </p>

            <div className="space-y-2 mb-4">
              {availableUnits.map((unit) => {
                const selected = selectedUnits.has(unit.id);
                return (
                  <Card
                    key={unit.id}
                    className={`cursor-pointer transition-all ${selected ? "ring-2 ring-primary bg-primary/5" : "hover:bg-accent/30"}`}
                    onClick={() => handleToggleUnit(unit.id)}
                  >
                    <CardContent className="p-3 flex items-center gap-3">
                      <Checkbox checked={selected} onCheckedChange={() => handleToggleUnit(unit.id)} />
                      <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{unit.name}</p>
                        <p className="text-muted-foreground truncate" style={{ fontSize: "0.75rem" }}>{unit.address}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 text-[11px]">{unit.reviews} reviews</Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                {selectedUnits.size} unidade(s) selecionada(s)
              </span>
              <Button variant="ghost" size="sm" onClick={() => setSelectedUnits(new Set(availableUnits.map((u) => u.id)))}>
                Selecionar todas
              </Button>
            </div>
          </motion.div>
        );

      // ---- STEP 3: Automation Rules ----
      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-lg mx-auto"
          >
            <h2 className="mb-2">Configurar regras iniciais</h2>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "0.875rem" }}>
              Defina como as respostas serao geradas e publicadas automaticamente.
            </p>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p style={{ fontWeight: 500 }}>Auto-gerar respostas</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                        A IA gera rascunho automaticamente para novos reviews
                      </p>
                    </div>
                    <Switch checked={autoGenerate} onCheckedChange={setAutoGenerate} />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-border">
                    <div>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-2">Auto-publicar a partir de</p>
                      <div className="flex gap-2">
                        {[3, 4, 5].map((s) => (
                          <button
                            key={s}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border transition-colors ${
                              autoPublishMinStars === s
                                ? "bg-primary text-primary-foreground border-primary"
                                : "border-border hover:bg-accent"
                            }`}
                            style={{ fontSize: "0.875rem" }}
                            onClick={() => setAutoPublishMinStars(s)}
                          >
                            {s}
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span style={{ fontSize: "0.75rem" }}>+</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-2">Exigir aprovacao ate</p>
                      <div className="flex gap-2">
                        {[1, 2, 3].map((s) => (
                          <button
                            key={s}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border transition-colors ${
                              approvalMaxStars === s
                                ? "bg-amber-600 text-white border-amber-600"
                                : "border-border hover:bg-accent"
                            }`}
                            style={{ fontSize: "0.875rem" }}
                            onClick={() => setApprovalMaxStars(s)}
                          >
                            {s}
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        ))}
                      </div>
                      <p className="text-muted-foreground mt-2" style={{ fontSize: "0.75rem" }}>
                        Reviews com 1-{approvalMaxStars} estrela(s) precisarao de aprovacao manual antes de publicar.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <p className="text-blue-800 dark:text-blue-300" style={{ fontSize: "0.8125rem" }}>
                  Respostas automaticas com seguranca: reviews negativos sempre passam por revisao humana.
                </p>
              </div>
            </div>
          </motion.div>
        );

      // ---- STEP 4: Brand Voice ----
      case 4:
        return (
          <motion.div
            key="step4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-lg mx-auto"
          >
            <h2 className="mb-2">Configurar Brand Voice</h2>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "0.875rem" }}>
              Defina o tom de voz da sua marca para respostas personalizadas.
            </p>

            <div className="space-y-5">
              {/* Tone selection */}
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-2 block">Tom da marca</label>
                <div className="grid grid-cols-3 gap-3">
                  {tones.map((t) => (
                    <button
                      key={t.value}
                      className={`p-3 rounded-lg border text-center transition-colors ${
                        tone === t.value ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:bg-accent"
                      }`}
                      onClick={() => setTone(t.value)}
                    >
                      <span style={{ fontSize: "1.5rem" }}>{t.emoji}</span>
                      <p style={{ fontSize: "0.8125rem", fontWeight: 500 }} className="mt-1">{t.label}</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Formality */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Formalidade</label>
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    {formality[0] <= 2 ? "Casual" : formality[0] <= 3 ? "Neutro" : "Formal"}
                  </span>
                </div>
                <Slider value={formality} onValueChange={setFormality} min={1} max={5} step={1} />
                <div className="flex justify-between mt-1">
                  <span className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Casual</span>
                  <span className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Formal</span>
                </div>
              </div>

              {/* Emoji Level */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Nivel de emojis</label>
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    {emojiLevel[0] === 0 ? "Nenhum" : emojiLevel[0] === 1 ? "Sutil" : emojiLevel[0] === 2 ? "Moderado" : "Expressivo"}
                  </span>
                </div>
                <Slider value={emojiLevel} onValueChange={setEmojiLevel} min={0} max={3} step={1} />
                <div className="flex justify-between mt-1">
                  <span style={{ fontSize: "0.625rem" }}>Nenhum</span>
                  <span style={{ fontSize: "0.625rem" }}>😊❤️🙏</span>
                </div>
              </div>

              {/* Signature */}
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Assinatura</label>
                <Input className="mt-1" value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="-- Equipe {CLINICA}" />
              </div>

              {/* CTA */}
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Contato (WhatsApp / link)</label>
                <Input className="mt-1" value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} placeholder="wa.me/5511999999999" />
              </div>

              {/* Preview */}
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <p style={{ fontSize: "0.75rem", fontWeight: 500 }} className="text-muted-foreground mb-2">Preview da resposta:</p>
                  <p style={{ fontSize: "0.8125rem" }} className="whitespace-pre-line">
                    {formality[0] >= 4 ? "Prezado(a)" : formality[0] >= 3 ? "Ola" : "Oi"} Maria{emojiLevel[0] >= 1 ? " !" : ","}{"\n\n"}
                    {tone === "premium"
                      ? "Foi uma satisfacao proporcionar uma experiencia a altura."
                      : tone === "leve"
                      ? "Ficamos super felizes com o seu feedback!"
                      : "Agradecemos seu feedback. Sua opiniao e muito importante."}{"\n\n"}
                    {signature}
                    {ctaLink ? `\nFale conosco: ${ctaLink}` : ""}
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        );

      // ---- STEP 5: First Sync + Success ----
      case 5:
        return (
          <motion.div
            key="step5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto text-center"
          >
            {!syncDone ? (
              <>
                <h2 className="mb-2">Primeiro Sync</h2>
                <p className="text-muted-foreground mb-6" style={{ fontSize: "0.875rem" }}>
                  Vamos sincronizar seus reviews do Google para comecar.
                </p>

                {!syncing ? (
                  <Card className="border-2 border-dashed">
                    <CardContent className="p-8">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mx-auto mb-4">
                        <RefreshCw className="w-8 h-8 text-blue-500" />
                      </div>
                      <p style={{ fontWeight: 500 }} className="mb-2">Pronto para sincronizar</p>
                      <p className="text-muted-foreground mb-4" style={{ fontSize: "0.8125rem" }}>
                        {selectedUnits.size} unidade(s) selecionada(s)
                      </p>
                      <Button className="gap-2" onClick={handleFirstSync}>
                        <RefreshCw className="w-4 h-4" /> Iniciar sincronizacao
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-8">
                      <RefreshCw className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                      <p style={{ fontWeight: 500 }} className="mb-3">Sincronizando reviews...</p>
                      <Progress value={Math.min(syncProgress, 100)} className="h-2 mb-2" />
                      <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                        Buscando reviews de {selectedUnits.size} unidade(s)...
                      </p>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="mb-2">Tudo pronto!</h2>
                <p className="text-muted-foreground mb-2" style={{ fontSize: "0.875rem" }}>
                  Sincronizacao concluida com sucesso.
                </p>

                <div className="grid grid-cols-3 gap-3 my-6">
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>{selectedUnits.size}</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>Unidades</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>307</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>Reviews</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>12</p>
                      <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>Nao respondidos</p>
                    </CardContent>
                  </Card>
                </div>

                <Button size="lg" className="gap-2 px-8" onClick={handleComplete}>
                  Ir para Inbox <ArrowRight className="w-4 h-4" />
                </Button>
              </>
            )}
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-border flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span style={{ fontSize: "1rem", fontWeight: 600 }} className="text-foreground">ReplyPilot</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          {/* Step indicators */}
          <div className="hidden sm:flex items-center gap-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i < step ? "bg-green-500" : i === step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
          <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
            Passo {step + 1} de {TOTAL_STEPS}
          </span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="w-full h-1 bg-muted">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {renderStep()}
        </div>
      </div>

      {/* Footer nav */}
      {step > 0 && (
        <footer className="border-t border-border p-4">
          <div className="max-w-2xl mx-auto flex justify-between">
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} className="gap-1.5">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Button>
            {step < TOTAL_STEPS - 1 && (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed()} className="gap-1.5">
                Continuar <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
