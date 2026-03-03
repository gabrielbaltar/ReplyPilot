import { useState, useMemo, useEffect } from "react";
import { Star, Filter, Sparkles, CheckCircle2, Send, Search, Inbox as InboxIcon } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { type Review } from "../../data/mock-data";
import { ReviewDetailPanel } from "../ReviewDetailPanel";
import { reviewsDb } from "../../lib/database";
import { useOrgPlan } from "../../lib/plan";
import { useAuth } from "../../lib/auth-context";

const statusConfig: Record<Review["status"], { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  none: { label: "Nao respondido", variant: "destructive" },
  draft: { label: "Rascunho", variant: "secondary" },
  approved: { label: "Aprovado", variant: "outline" },
  posted: { label: "Publicado", variant: "default" },
  failed: { label: "Falhou", variant: "destructive" },
};

export function InboxPage() {
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterRating, setFilterRating] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { user } = useAuth();
  const { plan, limits } = useOrgPlan();
  const isAdmin = user?.role === "admin" || user?.role === "superadmin";

  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      const { data, error } = await reviewsDb.getAll();
      if (error) setError(String(error));
      else setReviewsList(data || []);
      setLoading(false);
    };
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    return reviewsList.filter((r) => {
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      if (filterRating !== "all" && r.rating !== parseInt(filterRating)) return false;
      if (searchQuery && !r.text.toLowerCase().includes(searchQuery.toLowerCase()) && !r.author.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [reviewsList, filterStatus, filterRating, searchQuery]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredReviews.map((r) => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleStatusChange = async (id: string, status: Review["status"]) => {
    setActionError(null);
    if (!isAdmin && (status === "approved" || status === "posted")) {
      setActionError("Apenas admin pode aprovar/publicar.");
      return;
    }
    if (status === "posted" && !limits.autoPublish) {
      setActionError("Auto-publicacao exige plano Pro ou Business.");
      return;
    }
    await reviewsDb.updateStatus(id, status);
    setReviewsList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleBulkAction = async (action: "generate" | "approve" | "publish") => {
    setActionError(null);
    if (!isAdmin && (action === "approve" || action === "publish")) {
      setActionError("Apenas admin pode aprovar/publicar.");
      return;
    }
    if (action === "publish" && !limits.autoPublish) {
      setActionError("Auto-publicacao exige plano Pro ou Business.");
      return;
    }
    setReviewsList((prev) =>
      prev.map((r) => {
        if (!selectedIds.has(r.id)) return r;
        if (action === "generate") return { ...r, status: "draft" as const };
        if (action === "approve") return { ...r, status: "approved" as const };
        if (action === "publish" && (r.status === "approved" || r.rating >= 4)) return { ...r, status: "posted" as const };
        return r;
      })
    );
    if (action === "approve") await reviewsDb.bulkUpdateStatus(Array.from(selectedIds), "approved");
    if (action === "publish") await reviewsDb.bulkUpdateStatus(Array.from(selectedIds), "posted");
    setSelectedIds(new Set());
  };

  const unrepliedCount = reviewsList.filter((r) => r.status === "none").length;

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1>Inbox</h1>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
            {loading ? "Carregando..." : `${unrepliedCount} reviews aguardando resposta`}
            {error ? ` • Erro: ${error}` : ""}
          </p>
          <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Plano atual: {plan.toUpperCase()}</p>
          {actionError && <p className="text-red-600 text-xs">{actionError}</p>}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por autor ou conteudo..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-1.5">
            <Filter className="w-4 h-4" /> Filtros
          </Button>
        </div>
      </div>

      {showFilters && (
        <Card>
          <CardContent className="p-3">
            <div className="flex flex-wrap gap-3">
              <div>
                <label style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Status</label>
                <select className="block mt-1 bg-input-background rounded-md px-2 py-1.5 border border-border" style={{ fontSize: "0.8125rem" }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="all">Todos</option>
                  <option value="none">Nao respondido</option>
                  <option value="draft">Rascunho</option>
                  <option value="approved">Aprovado</option>
                  <option value="posted">Publicado</option>
                  <option value="failed">Falhou</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Estrelas</label>
                <select className="block mt-1 bg-input-background rounded-md px-2 py-1.5 border border-border" style={{ fontSize: "0.8125rem" }} value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
                  <option value="all">Todas</option>
                  <option value="1">1 estrela</option>
                  <option value="2">2 estrelas</option>
                  <option value="3">3 estrelas</option>
                  <option value="4">4 estrelas</option>
                  <option value="5">5 estrelas</option>
                </select>
              </div>
              <Button variant="ghost" size="sm" className="self-end" onClick={() => { setFilterStatus("all"); setFilterRating("all"); setSearchQuery(""); }}>
                Limpar filtros
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bulk Actions */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
          <span style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{selectedIds.size} selecionado(s)</span>
          <div className="flex gap-2 ml-auto">
          <Button size="sm" variant="outline" onClick={() => handleBulkAction("generate")} className="gap-1.5 h-7" style={{ fontSize: "0.75rem" }}>
            <Sparkles className="w-3.5 h-3.5" /> Gerar respostas
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulkAction("approve")} disabled={!isAdmin} className="gap-1.5 h-7" style={{ fontSize: "0.75rem" }}>
            <CheckCircle2 className="w-3.5 h-3.5" /> Aprovar
          </Button>
          <Button size="sm" onClick={() => handleBulkAction("publish")} disabled={!isAdmin || !limits.autoPublish} className="gap-1.5 h-7" style={{ fontSize: "0.75rem" }}>
            <Send className="w-3.5 h-3.5" /> Publicar
          </Button>
          </div>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <InboxIcon className="w-8 h-8 text-muted-foreground animate-pulse" />
          </div>
          <p style={{ fontWeight: 500 }}>Carregando reviews...</p>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <InboxIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <p style={{ fontWeight: 500 }}>Nenhum review encontrado</p>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Tente ajustar os filtros ou sincronize novos reviews.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Header */}
          <div className="hidden md:flex items-center gap-3 px-4 py-2 text-muted-foreground" style={{ fontSize: "0.75rem" }}>
            <Checkbox checked={selectedIds.size === filteredReviews.length && filteredReviews.length > 0} onCheckedChange={handleSelectAll} />
            <span className="w-20">Estrelas</span>
            <span className="w-32">Autor</span>
            <span className="flex-1">Review</span>
            <span className="w-36">Unidade</span>
            <span className="w-28">Status</span>
            <span className="w-24">Data</span>
          </div>

          {filteredReviews.map((review) => (
            <Card
              key={review.id}
              className={`cursor-pointer transition-colors hover:bg-accent/30 ${review.rating <= 2 ? "border-l-4 border-l-destructive" : ""} ${selectedIds.has(review.id) ? "bg-accent/20" : ""}`}
              onClick={() => setSelectedReview(review)}
            >
              <CardContent className="p-3 md:p-4">
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                  <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedIds.has(review.id)}
                      onCheckedChange={() => handleToggleSelect(review.id)}
                    />
                  </div>
                  <div className="flex gap-0.5 w-20 shrink-0">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                    ))}
                  </div>
                  <span className="w-32 shrink-0 truncate" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{review.author}</span>
                  <span className="flex-1 text-muted-foreground truncate" style={{ fontSize: "0.8125rem" }}>{review.text}</span>
                  <span className="hidden lg:block w-36 shrink-0 text-muted-foreground truncate" style={{ fontSize: "0.75rem" }}>{review.unit.split(" - ")[1]}</span>
                  <div className="w-28 shrink-0">
                    <Badge variant={statusConfig[review.status].variant} className="text-[11px]">
                      {statusConfig[review.status].label}
                    </Badge>
                  </div>
                  <span className="w-24 shrink-0 text-muted-foreground" style={{ fontSize: "0.75rem" }}>{review.date}</span>
                  {review.riskLevel === "high" && (
                    <Badge variant="destructive" className="text-[10px]">Atencao</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Panel */}
      {selectedReview && (
        <ReviewDetailPanel
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
