import { useState } from "react";
import { Zap, AlertTriangle, Play, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useOrgPlan } from "../../lib/plan";
import { useAuth } from "../../lib/auth-context";

export function AutomationsPage() {
  const { plan, limits } = useOrgPlan();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "superadmin";
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [autoPublish, setAutoPublish] = useState(true);
  const [minStars, setMinStars] = useState(4);
  const [approvalMax, setApprovalMax] = useState(3);
  const [scheduleStart, setScheduleStart] = useState("08:00");
  const [scheduleEnd, setScheduleEnd] = useState("20:00");
  const [dailyLimit, setDailyLimit] = useState(20);
  const [blockedWords, setBlockedWords] = useState("processo, advogado, denuncia");
  const [simRating, setSimRating] = useState(2);
  const [simKeyword, setSimKeyword] = useState("demora");
  const [showSim, setShowSim] = useState(false);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1>Automacoes</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Configure respostas automaticas com seguranca • Plano {plan.toUpperCase()}
        </p>
        {!limits.advancedAutomation && (
          <p className="text-amber-600 text-xs mt-1">Automacoes avancadas disponiveis a partir do plano Pro.</p>
        )}
        {!isAdmin && <p className="text-red-600 text-xs mt-1">Apenas admin pode alterar automacoes.</p>}
      </div>

      {/* Global Toggle */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p style={{ fontWeight: 600 }}>Automacoes globais</p>
                <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Ativar/desativar todas as automacoes</p>
              </div>
            </div>
            <Switch checked={globalEnabled} onCheckedChange={setGlobalEnabled} disabled={!isAdmin} />
          </div>
        </CardContent>
      </Card>

      {globalEnabled && (
        <>
          {/* Rules */}
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Regras de automacao</CardTitle>
              <CardDescription>Defina como as respostas sao geradas e publicadas automaticamente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>Auto-gerar respostas</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Gerar rascunho automaticamente para novos reviews</p>
                </div>
                <Switch checked={autoGenerate} onCheckedChange={setAutoGenerate} disabled={!isAdmin} />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>Auto-publicar</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Publicar automaticamente reviews com estrelas minimas</p>
                </div>
                <Switch checked={autoPublish} onCheckedChange={setAutoPublish} disabled={!limits.autoPublish || !isAdmin} />
              </div>

              {autoPublish && limits.autoPublish && (
                <div className="pl-4 border-l-2 border-border space-y-4">
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Estrelas minimas para auto-publicar</label>
                    <div className="flex gap-2 mt-1">
                      {[3, 4, 5].map((s) => (
                        <button
                          key={s}
                          className={`px-3 py-1.5 rounded-md border ${minStars === s ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-accent"}`}
                          style={{ fontSize: "0.8125rem" }}
                          onClick={() => setMinStars(s)}
                        >
                          {s}+ estrelas
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Exigir aprovacao ate</label>
                    <div className="flex gap-2 mt-1">
                      {[1, 2, 3].map((s) => (
                        <button
                          key={s}
                          className={`px-3 py-1.5 rounded-md border ${approvalMax === s ? "bg-amber-600 text-white border-amber-600" : "border-border hover:bg-accent"}`}
                          style={{ fontSize: "0.8125rem" }}
                          onClick={() => setApprovalMax(s)}
                        >
                          {s} estrela{s > 1 ? "s" : ""}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Horario permitido</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input type="time" value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} className="w-28" disabled={!limits.advancedAutomation || !isAdmin} />
                    <span className="text-muted-foreground">ate</span>
                    <Input type="time" value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} className="w-28" disabled={!limits.advancedAutomation || !isAdmin} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Limite diario</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input type="number" value={dailyLimit} onChange={(e) => setDailyLimit(parseInt(e.target.value))} className="w-24" disabled={!limits.advancedAutomation || !isAdmin} />
                    <span className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>respostas/dia</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exceptions */}
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Excecoes e seguranca</CardTitle>
              <CardDescription>Proteja-se de respostas automaticas em situacoes sensiveis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label style={{ fontSize: "0.8125rem" }}>Palavras bloqueadas (do_not_say)</label>
                <textarea
                  className="w-full mt-1 p-2 border border-border rounded-lg bg-input-background resize-y min-h-[60px]"
                  style={{ fontSize: "0.8125rem" }}
                  value={blockedWords}
                  onChange={(e) => setBlockedWords(e.target.value)}
                  placeholder="processo, advogado, denuncia..."
                />
                <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>Separe por virgula. Respostas contendo essas palavras serao bloqueadas.</p>
              </div>

              <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p style={{ fontSize: "0.8125rem", fontWeight: 500 }} className="text-amber-800 dark:text-amber-300">Temas sensiveis</p>
                  <p className="text-amber-700 dark:text-amber-400" style={{ fontSize: "0.75rem" }}>Reviews mencionando saude, dados pessoais ou reclamacoes graves sempre exigem aprovacao manual.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Simulator */}
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
                <Play className="w-4 h-4" /> Simulador
              </CardTitle>
              <CardDescription>Teste como as automacoes funcionariam com um review simulado</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <div>
                  <label style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Estrelas</label>
                  <select className="block mt-1 bg-input-background rounded-md px-2 py-1.5 border border-border" style={{ fontSize: "0.8125rem" }} value={simRating} onChange={(e) => setSimRating(parseInt(e.target.value))}>
                    {[1, 2, 3, 4, 5].map((s) => (<option key={s} value={s}>{s} estrela{s > 1 ? "s" : ""}</option>))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Palavra-chave</label>
                  <Input className="mt-1 w-40" value={simKeyword} onChange={(e) => setSimKeyword(e.target.value)} style={{ fontSize: "0.8125rem" }} />
                </div>
                <Button variant="outline" size="sm" className="self-end gap-1.5" onClick={() => setShowSim(true)}>
                  <Play className="w-3.5 h-3.5" /> Simular
                </Button>
              </div>

              {showSim && (
                <div className="p-3 bg-muted rounded-lg space-y-2">
                  <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Resultado da simulacao:</p>
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-500" />
                    <p style={{ fontSize: "0.8125rem" }}>
                      Review {simRating} estrela{simRating > 1 ? "s" : ""} com "{simKeyword}":
                    </p>
                  </div>
                  <ul className="space-y-1 ml-6" style={{ fontSize: "0.8125rem" }}>
                    <li className="flex items-center gap-2">
                      <Badge variant={autoGenerate ? "default" : "secondary"} className="text-[10px]">
                        {autoGenerate ? "SIM" : "NAO"}
                      </Badge>
                      Auto-gerar resposta
                    </li>
                    <li className="flex items-center gap-2">
                      <Badge variant={simRating >= minStars && autoPublish ? "default" : "destructive"} className="text-[10px]">
                        {simRating >= minStars && autoPublish ? "SIM" : "NAO"}
                      </Badge>
                      Auto-publicar
                    </li>
                    <li className="flex items-center gap-2">
                      <Badge variant={simRating <= approvalMax ? "default" : "secondary"} className="text-[10px]">
                        {simRating <= approvalMax ? "SIM" : "NAO"}
                      </Badge>
                      Exigir aprovacao
                    </li>
                    {blockedWords.split(",").some((w) => simKeyword.toLowerCase().includes(w.trim().toLowerCase())) && (
                      <li className="flex items-center gap-2">
                        <Badge variant="destructive" className="text-[10px]">BLOQUEADO</Badge>
                        Palavra bloqueada detectada
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex justify-end">
        <Button className="gap-1.5">Salvar configuracoes</Button>
      </div>
    </div>
  );
}
