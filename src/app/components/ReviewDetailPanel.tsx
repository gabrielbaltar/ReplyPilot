import { useState } from "react";
import { X, Star, Sparkles, AlertTriangle, Clock, Send, Save, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Separator } from "./ui/separator";
import type { Review } from "../data/mock-data";

interface ReviewDetailPanelProps {
  review: Review;
  onClose: () => void;
  onStatusChange: (id: string, status: Review["status"]) => void;
}

const aiResponses = [
  "Obrigado pelo seu feedback, {author}! Valorizamos muito a sua opiniao e estamos sempre buscando melhorar nossos servicos. Esperamos atende-lo(a) novamente em breve. -- Equipe Saude Plena",
  "Agradecemos por compartilhar sua experiencia, {author}. Sua avaliacao e muito importante para continuarmos evoluindo. Conte conosco! -- Equipe Saude Plena",
  "{author}, muito obrigado pela avaliacao! Ficamos felizes em saber da sua experiencia. Qualquer duvida, estamos a disposicao pelo WhatsApp: wa.me/5511999999999 -- Equipe Saude Plena",
];

const aiResponsesNeg = [
  "{author}, lamentamos profundamente pela experiencia relatada. Isso nao reflete nosso padrao de atendimento. Gostaramos de conversar com voce para resolver essa situacao. Entre em contato: wa.me/5511999999999 -- Equipe Saude Plena",
  "Pedimos sinceras desculpas, {author}. Seu feedback e valioso e ja estamos tomando providencias. Ficaremos gratos se nos der a oportunidade de reverter essa experiencia. -- Equipe Saude Plena",
  "{author}, sentimos muito! Vamos investigar o ocorrido e garantir que nao se repita. Por favor, fale conosco pelo WhatsApp para resolvermos juntos: wa.me/5511999999999 -- Equipe Saude Plena",
];

export function ReviewDetailPanel({ review, onClose, onStatusChange }: ReviewDetailPanelProps) {
  const [response, setResponse] = useState(review.draftResponse || "");
  const [generating, setGenerating] = useState(false);
  const [generatedResponses, setGeneratedResponses] = useState<string[]>([]);
  const [charCount, setCharCount] = useState(response.length);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const templates = review.rating <= 3 ? aiResponsesNeg : aiResponses;
      setGeneratedResponses(templates.map((t) => t.replace("{author}", review.author.split(" ")[0])));
      setGenerating(false);
    }, 1500);
  };

  const handleUseResponse = (text: string) => {
    setResponse(text);
    setCharCount(text.length);
    setGeneratedResponses([]);
  };

  const needsApproval = review.rating <= 3;
  const isHighRisk = review.riskLevel === "high";

  const sentimentConfig = {
    positive: { label: "Positivo", color: "bg-green-100 text-green-700" },
    negative: { label: "Negativo", color: "bg-red-100 text-red-700" },
    neutral: { label: "Neutro", color: "bg-gray-100 text-gray-700" },
  };

  const riskConfig = {
    low: { label: "Baixo", color: "bg-green-100 text-green-700" },
    medium: { label: "Medio", color: "bg-amber-100 text-amber-700" },
    high: { label: "Alto", color: "bg-red-100 text-red-700" },
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-background border-l border-border shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3>Detalhe do Review</h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-accent">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Review Info */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p style={{ fontWeight: 600 }}>{review.author}</p>
              <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>{review.unit}</p>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
            <Clock className="w-3.5 h-3.5" />
            <span>{review.date}</span>
            <Badge variant="outline">Google</Badge>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <p style={{ fontSize: "0.875rem" }}>"{review.text}"</p>
          </div>
        </div>

        <Separator />

        {/* Insights */}
        <div>
          <p style={{ fontSize: "0.8125rem", fontWeight: 600 }} className="mb-2">Insight rapido</p>
          <div className="flex flex-wrap gap-2">
            <span className={`px-2 py-1 rounded-md ${sentimentConfig[review.sentiment].color}`} style={{ fontSize: "0.75rem" }}>
              Sentimento: {sentimentConfig[review.sentiment].label}
            </span>
            <span className={`px-2 py-1 rounded-md ${riskConfig[review.riskLevel].color}`} style={{ fontSize: "0.75rem" }}>
              Risco: {riskConfig[review.riskLevel].label}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {review.themes.map((t) => (
              <Badge key={t} variant="secondary" className="text-[11px]">{t}</Badge>
            ))}
          </div>
        </div>

        {needsApproval && (
          <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-amber-800 dark:text-amber-300" style={{ fontSize: "0.8125rem" }}>Reviews 1-3 estrelas exigem aprovacao manual antes da publicacao.</p>
          </div>
        )}

        {isHighRisk && (
          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <p className="text-red-800 dark:text-red-300" style={{ fontSize: "0.8125rem" }}>Risco alto detectado. Auto-publicacao bloqueada. Requer aprovacao.</p>
          </div>
        )}

        <Separator />

        {/* Generate AI Response */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Gerar resposta com IA</p>
            <Button size="sm" onClick={handleGenerate} disabled={generating} className="gap-1.5 h-7" style={{ fontSize: "0.75rem" }}>
              <Sparkles className="w-3.5 h-3.5" />
              {generating ? "Gerando..." : "Gerar (3 variacoes)"}
            </Button>
          </div>

          {generatedResponses.length > 0 && (
            <Tabs defaultValue="a" className="mt-3">
              <TabsList className="w-full">
                <TabsTrigger value="a" className="flex-1" style={{ fontSize: "0.8125rem" }}>Opcao A</TabsTrigger>
                <TabsTrigger value="b" className="flex-1" style={{ fontSize: "0.8125rem" }}>Opcao B</TabsTrigger>
                <TabsTrigger value="c" className="flex-1" style={{ fontSize: "0.8125rem" }}>Opcao C</TabsTrigger>
              </TabsList>
              {generatedResponses.map((r, i) => (
                <TabsContent key={i} value={["a", "b", "c"][i]} className="mt-2">
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p style={{ fontSize: "0.8125rem" }}>{r}</p>
                  </div>
                  <Button size="sm" variant="outline" className="mt-2 gap-1.5" style={{ fontSize: "0.75rem" }} onClick={() => handleUseResponse(r)}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Usar esta
                  </Button>
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>

        <Separator />

        {/* Editor */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Resposta</p>
            <span className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{charCount}/4096</span>
          </div>
          <textarea
            className="w-full min-h-[120px] p-3 border border-border rounded-lg bg-input-background resize-y"
            style={{ fontSize: "0.875rem" }}
            value={response}
            onChange={(e) => { setResponse(e.target.value); setCharCount(e.target.value.length); }}
            placeholder="Digite ou gere uma resposta com IA..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-border bg-background">
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 gap-1.5" onClick={() => { onStatusChange(review.id, "draft"); onClose(); }}>
            <Save className="w-4 h-4" /> Salvar rascunho
          </Button>
          {needsApproval ? (
            <Button className="flex-1 gap-1.5 bg-amber-600 hover:bg-amber-700" onClick={() => { onStatusChange(review.id, "approved"); onClose(); }}>
              <CheckCircle2 className="w-4 h-4" /> Aprovar
            </Button>
          ) : (
            <Button className="flex-1 gap-1.5" onClick={() => { onStatusChange(review.id, "posted"); onClose(); }}>
              <Send className="w-4 h-4" /> Publicar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}