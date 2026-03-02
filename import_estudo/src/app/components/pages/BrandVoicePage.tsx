import { useState } from "react";
import { Mic2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Slider } from "../ui/slider";
import { Separator } from "../ui/separator";

export function BrandVoicePage() {
  const [tone, setTone] = useState("profissional");
  const [formality, setFormality] = useState([3]);
  const [emojiLevel, setEmojiLevel] = useState([1]);
  const [signature, setSignature] = useState("-- Equipe Saude Plena");
  const [cta, setCta] = useState("wa.me/5511999999999");
  const [doNotSay, setDoNotSay] = useState("gratis, barato, desconto, promocao");

  const tones = [
    { value: "profissional", label: "Profissional", desc: "Tom serio e confiavel" },
    { value: "leve", label: "Leve", desc: "Amigavel e acessivel" },
    { value: "premium", label: "Premium", desc: "Sofisticado e exclusivo" },
  ];

  const generatePreview = () => {
    const emojiStr = emojiLevel[0] === 0 ? "" : emojiLevel[0] === 1 ? " !" : emojiLevel[0] === 2 ? " ! ❤️" : " ! 😊❤️🙏";
    const formalPrefix = formality[0] <= 2 ? "Oi" : formality[0] <= 3 ? "Ola" : "Prezado(a)";
    const toneStyle = tone === "premium" ? "E uma satisfacao saber que proporcionamos uma experiencia a altura das suas expectativas." : tone === "leve" ? "Ficamos super felizes com o seu feedback!" : "Agradecemos seu feedback. Sua opiniao e muito importante para nos.";

    return `${formalPrefix} Maria${emojiStr}\n\n${toneStyle}\n\nConte conosco sempre${emojiLevel[0] > 0 ? " 😊" : "."}\n\n${signature}\n${cta ? `Fale conosco: ${cta}` : ""}`;
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1>Brand Voice</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Configure a voz da sua marca para respostas com IA</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Config */}
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Tom da marca</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-3">
                {tones.map((t) => (
                  <button
                    key={t.value}
                    className={`p-3 rounded-lg border text-left transition-colors ${tone === t.value ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
                    onClick={() => setTone(t.value)}
                  >
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{t.label}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{t.desc}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Configuracoes detalhadas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label style={{ fontSize: "0.8125rem" }}>Formalidade</label>
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    {formality[0] <= 1 ? "Muito casual" : formality[0] <= 2 ? "Casual" : formality[0] <= 3 ? "Neutro" : formality[0] <= 4 ? "Formal" : "Muito formal"}
                  </span>
                </div>
                <Slider value={formality} onValueChange={setFormality} min={1} max={5} step={1} />
                <div className="flex justify-between mt-1">
                  <span className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Casual</span>
                  <span className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Formal</span>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label style={{ fontSize: "0.8125rem" }}>Nivel de emojis</label>
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    {emojiLevel[0] === 0 ? "Nenhum" : emojiLevel[0] === 1 ? "Sutil" : emojiLevel[0] === 2 ? "Moderado" : "Expressivo"}
                  </span>
                </div>
                <Slider value={emojiLevel} onValueChange={setEmojiLevel} min={0} max={3} step={1} />
                <div className="flex justify-between mt-1">
                  <span style={{ fontSize: "0.625rem" }}>0</span>
                  <span style={{ fontSize: "0.625rem" }}>😊</span>
                  <span style={{ fontSize: "0.625rem" }}>😊❤️</span>
                  <span style={{ fontSize: "0.625rem" }}>😊❤️🙏</span>
                </div>
              </div>

              <Separator />

              <div>
                <label style={{ fontSize: "0.8125rem" }}>Assinatura</label>
                <Input className="mt-1" value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="-- Equipe {CLINICA}" />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem" }}>CTA padrao (WhatsApp/link)</label>
                <Input className="mt-1" value={cta} onChange={(e) => setCta(e.target.value)} placeholder="wa.me/5511999999999" />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem" }}>Frases proibidas (do not say)</label>
                <textarea
                  className="w-full mt-1 p-2 border border-border rounded-lg bg-input-background resize-y min-h-[60px]"
                  style={{ fontSize: "0.8125rem" }}
                  value={doNotSay}
                  onChange={(e) => setDoNotSay(e.target.value)}
                  placeholder="gratis, barato, promocao..."
                />
                <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>Separe por virgula.</p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button className="gap-1.5">Salvar Brand Voice</Button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-2">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
                <Eye className="w-4 h-4" /> Preview ao vivo
              </CardTitle>
              <CardDescription>Como ficaria uma resposta para review 5 estrelas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="whitespace-pre-line" style={{ fontSize: "0.8125rem" }}>{generatePreview()}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-700" style={{ fontSize: "0.625rem" }}>Tom: {tones.find((t) => t.value === tone)?.label}</span>
                <span className="px-2 py-1 rounded-md bg-purple-50 text-purple-700" style={{ fontSize: "0.625rem" }}>Formalidade: {formality[0]}/5</span>
                <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-700" style={{ fontSize: "0.625rem" }}>Emojis: {emojiLevel[0]}/3</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
