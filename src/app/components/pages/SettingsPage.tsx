import { useState } from "react";
import { useNavigate } from "react-router";
import { Users, Shield, Building2, HelpCircle, BookOpen, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Separator } from "../ui/separator";

const teamMembers = [
  { id: "m1", name: "Dr. Paulo Pereira", email: "paulo@saudeplena.com", role: "Owner", avatar: "PP" },
  { id: "m2", name: "Ana Rodrigues", email: "ana@saudeplena.com", role: "Admin", avatar: "AR" },
  { id: "m3", name: "Carlos Lima", email: "carlos@saudeplena.com", role: "Member", avatar: "CL" },
];

const roleConfig = {
  Owner: { color: "bg-purple-100 text-purple-700" },
  Admin: { color: "bg-blue-100 text-blue-700" },
  Member: { color: "bg-gray-100 text-gray-700" },
};

export function SettingsPage() {
  const navigate = useNavigate();
  const [orgName, setOrgName] = useState("Clinica Saude Plena");
  const [inviteEmail, setInviteEmail] = useState("");

  const handleResetOnboarding = () => {
    localStorage.removeItem("replypilot_onboarding");
    navigate("/onboarding");
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1>Configuracoes</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Gerencie sua organizacao, equipe e permissoes</p>
      </div>

      <Tabs defaultValue="org">
        <TabsList>
          <TabsTrigger value="org" className="gap-1.5"><Building2 className="w-3.5 h-3.5" /> Organizacao</TabsTrigger>
          <TabsTrigger value="team" className="gap-1.5"><Users className="w-3.5 h-3.5" /> Equipe</TabsTrigger>
          <TabsTrigger value="help" className="gap-1.5"><HelpCircle className="w-3.5 h-3.5" /> Ajuda</TabsTrigger>
        </TabsList>

        <TabsContent value="org" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Dados da organizacao</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label style={{ fontSize: "0.8125rem" }}>Nome da organizacao</label>
                <Input className="mt-1" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "0.8125rem" }}>ID da organizacao</label>
                <Input className="mt-1" value="org_saudeplena_001" disabled />
                <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>Usado para integracao via API (em breve).</p>
              </div>
              <Button>Salvar</Button>
            </CardContent>
          </Card>

          <Card className="border-dashed">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontWeight: 500 }}>Refazer onboarding</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Voltar ao fluxo de configuracao inicial</p>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={handleResetOnboarding}>
                  <RotateCcw className="w-3.5 h-3.5" /> Refazer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Membros da equipe</CardTitle>
              <CardDescription>Gerencie quem tem acesso ao painel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {teamMembers.map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <span className="text-primary-foreground" style={{ fontSize: "0.6875rem", fontWeight: 600 }}>{m.avatar}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{m.name}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{m.email}</p>
                  </div>
                  <Badge className={`${(roleConfig as any)[m.role].color} text-[11px]`}>{m.role}</Badge>
                </div>
              ))}

              <Separator className="my-4" />

              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-2">Convidar membro</p>
                <div className="flex gap-2">
                  <Input placeholder="email@empresa.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="flex-1" />
                  <select className="bg-input-background rounded-md px-2 py-1.5 border border-border" style={{ fontSize: "0.8125rem" }}>
                    <option>Member</option>
                    <option>Admin</option>
                  </select>
                  <Button>Convidar</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
                <Shield className="w-4 h-4" /> Permissoes por funcao
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full" style={{ fontSize: "0.8125rem" }}>
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 pr-4 text-muted-foreground" style={{ fontWeight: 500, fontSize: "0.75rem" }}>Permissao</th>
                      <th className="text-center py-2 px-3 text-muted-foreground" style={{ fontWeight: 500, fontSize: "0.75rem" }}>Owner</th>
                      <th className="text-center py-2 px-3 text-muted-foreground" style={{ fontWeight: 500, fontSize: "0.75rem" }}>Admin</th>
                      <th className="text-center py-2 px-3 text-muted-foreground" style={{ fontWeight: 500, fontSize: "0.75rem" }}>Member</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { perm: "Ver reviews", owner: true, admin: true, member: true },
                      { perm: "Gerar respostas IA", owner: true, admin: true, member: true },
                      { perm: "Aprovar respostas", owner: true, admin: true, member: false },
                      { perm: "Publicar respostas", owner: true, admin: true, member: false },
                      { perm: "Configurar automacoes", owner: true, admin: true, member: false },
                      { perm: "Gerenciar equipe", owner: true, admin: false, member: false },
                      { perm: "Gerenciar cobranca", owner: true, admin: false, member: false },
                    ].map((row) => (
                      <tr key={row.perm} className="border-b border-border/50">
                        <td className="py-2 pr-4">{row.perm}</td>
                        <td className="text-center py-2 px-3">{row.owner ? "✓" : "—"}</td>
                        <td className="text-center py-2 px-3">{row.admin ? "✓" : "—"}</td>
                        <td className="text-center py-2 px-3">{row.member ? "✓" : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="help" className="mt-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Card className="cursor-pointer hover:bg-accent/30 transition-colors">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p style={{ fontWeight: 500 }}>Como conectar o Google</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Passo a passo para integrar o Google Business Profile</p>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:bg-accent/30 transition-colors">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p style={{ fontWeight: 500 }}>Boas praticas</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Dicas para respostas eficientes e profissionais</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}