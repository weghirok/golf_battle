import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trash2, Plus, Coins, Trophy, Users } from "lucide-react";

const initialPlayers = [
  { id: 1, name: "Aさん", half1: 0, half2: 0 },
  { id: 2, name: "Bさん", half1: 0, half2: 0 },
  { id: 3, name: "Cさん", half1: 0, half2: 0 },
  { id: 4, name: "Dさん", half1: 0, half2: 0 },
];

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function settle(players, unitPrice) {
  const creditors = players
    .map((p) => ({ ...p, total: toNumber(p.half1) + toNumber(p.half2) }))
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total);

  const debtors = players
    .map((p) => ({ ...p, total: toNumber(p.half1) + toNumber(p.half2) }))
    .filter((p) => p.total < 0)
    .map((p) => ({ ...p, debt: Math.abs(p.total) }))
    .sort((a, b) => b.debt - a.debt);

  const transfers = [];
  let i = 0;
  let j = 0;

  const creditorBalances = creditors.map((c) => ({ ...c, receive: c.total }));
  const debtorBalances = debtors.map((d) => ({ ...d, pay: d.debt }));

  while (i < debtorBalances.length && j < creditorBalances.length) {
    const payer = debtorBalances[i];
    const receiver = creditorBalances[j];
    const points = Math.min(payer.pay, receiver.receive);

    if (points > 0) {
      transfers.push({
        from: payer.name,
        to: receiver.name,
        points,
        amount: points * unitPrice,
      });
    }

    payer.pay -= points;
    receiver.receive -= points;

    if (payer.pay === 0) i += 1;
    if (receiver.receive === 0) j += 1;
  }

  return transfers;
}

function RankingCard({ title, items, scoreKey }) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((p, idx) => (
          <div key={p.id} className="flex items-center justify-between rounded-2xl border px-3 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <Badge variant={idx === 0 ? "default" : "secondary"}>{idx + 1}位</Badge>
              <span className="truncate font-medium">{p.name}</span>
            </div>
            <span className={`font-semibold ${p[scoreKey] < 0 ? "text-red-600" : "text-slate-900"}`}>
              {p[scoreKey] > 0 ? `+${p[scoreKey]}` : p[scoreKey]}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function GolfPointSettlementApp() {
  const [players, setPlayers] = useState(initialPlayers);
  const [unitPrice, setUnitPrice] = useState(100);
  const [nextId, setNextId] = useState(5);

  const enrichedPlayers = useMemo(() => {
    return players.map((p) => {
      const half1 = toNumber(p.half1);
      const half2 = toNumber(p.half2);
      return {
        ...p,
        half1,
        half2,
        total: half1 + half2,
      };
    });
  }, [players]);

  const half1Ranking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.half1 - a.half1), [enrichedPlayers]);
  const half2Ranking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.half2 - a.half2), [enrichedPlayers]);
  const totalRanking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.total - a.total), [enrichedPlayers]);
  const transfers = useMemo(() => settle(players, toNumber(unitPrice)), [players, unitPrice]);

  const grandTotal = useMemo(() => enrichedPlayers.reduce((sum, p) => sum + p.total, 0), [enrichedPlayers]);
  const totalPay = useMemo(() => transfers.reduce((sum, t) => sum + t.amount, 0), [transfers]);

  const addPlayer = () => {
    setPlayers((prev) => [...prev, { id: nextId, name: `参加者${nextId}`, half1: 0, half2: 0 }]);
    setNextId((v) => v + 1);
  };

  const updatePlayer = (id, field, value) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const removePlayer = (id) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const resetScores = () => {
    setPlayers((prev) => prev.map((p) => ({ ...p, half1: 0, half2: 0 })));
  };

  const formatCurrency = (value) => `¥${value.toLocaleString("ja-JP")}`;

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <div className="mx-auto max-w-3xl space-y-4 p-3 sm:p-4">
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">ゴルフ〇×カウンター</h1>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border p-3">
                  <div className="text-xs text-slate-500">参加者</div>
                  <div className="mt-1 flex items-center gap-2 text-xl font-bold">
                    <Users className="h-4 w-4" />
                    {players.length}人
                  </div>
                </div>
                <div className="rounded-2xl border p-3">
                  <Label htmlFor="unitPrice" className="text-xs text-slate-500">1ポイント単価</Label>
                  <Input
                    id="unitPrice"
                    inputMode="numeric"
                    type="number"
                    min="0"
                    className="mt-2 h-11 rounded-2xl text-base"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(toNumber(e.target.value))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={addPlayer} className="h-12 rounded-2xl text-base">
                  <Plus className="mr-2 h-4 w-4" />参加者追加
                </Button>
                <Button variant="outline" onClick={resetScores} className="h-12 rounded-2xl text-base">
                  スコアリセット
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">参加者入力</CardTitle>
            <CardDescription>参加者を一覧で表示しています。名前と前半・後半ポイントをそのまま入力してください。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enrichedPlayers.map((player) => (
              <div key={player.id} className="rounded-3xl border bg-white p-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label>名前</Label>
                    <Input
                      className="h-11 rounded-2xl text-base"
                      value={player.name}
                      onChange={(e) => updatePlayer(player.id, "name", e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-end gap-3">
                    <div className="space-y-2">
                      <Label>前半</Label>
                      <Input
                        inputMode="numeric"
                        type="number"
                        className="h-12 rounded-2xl text-lg"
                        value={player.half1}
                        onChange={(e) => updatePlayer(player.id, "half1", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>後半</Label>
                      <Input
                        inputMode="numeric"
                        type="number"
                        className="h-12 rounded-2xl text-lg"
                        value={player.half2}
                        onChange={(e) => updatePlayer(player.id, "half2", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>合計</Label>
                      <div className={`flex h-12 items-center justify-center rounded-2xl bg-slate-50 text-lg font-bold ${player.total < 0 ? "text-red-600" : "text-slate-900"}`}>
                        {player.total > 0 ? `+${player.total}` : player.total}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    onClick={() => removePlayer(player.id)}
                    className="h-11 w-full rounded-2xl text-red-600 hover:text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />この参加者を削除
                  </Button>
                </div>
              </div>
            ))}
            <div className="text-xs leading-5 text-slate-500">
              全員合計は {grandTotal > 0 ? `+${grandTotal}` : grandTotal} です。0に近いほど精算が分かりやすくなります。
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <RankingCard title="前半順位" items={half1Ranking} scoreKey="half1" />
          <RankingCard title="後半順位" items={half2Ranking} scoreKey="half2" />
          <RankingCard title="ラウンド順位" items={totalRanking} scoreKey="total" />
        </div>

        <Card className="rounded-3xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Coins className="h-4 w-4" />自動計算結果（相殺後の支払い）
            </CardTitle>
            <CardDescription>ここは入力欄ではありません。参加者のポイントを入れると、誰が誰にいくら払うかを自動表示します。</CardDescription>
          </CardHeader>
          <CardContent>
            {transfers.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-slate-500">
                まだ結果はありません。上で参加者の前半・後半ポイントを入力すると、ここに自動で表示されます。
              </div>
            ) : (
              <div className="space-y-3">
                {transfers.map((t, idx) => (
                  <div key={idx} className="rounded-2xl border p-4">
                    <div className="font-medium">
                      <span className="font-bold">{t.from}</span>
                      <span className="mx-2 text-slate-400">→</span>
                      <span className="font-bold">{t.to}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <div className="text-xs text-slate-500">ポイント</div>
                        <div className="mt-1 font-bold">{t.points}</div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <div className="text-xs text-slate-500">金額</div>
                        <div className="mt-1 font-bold">{formatCurrency(t.amount)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">現地で使う流れ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-slate-600">
            <p>1. スマホのホーム画面からアプリを開く</p>
            <p>2. 参加者名と前半・後半ポイントを入力する</p>
            <p>3. ラウンド後に支払い一覧を確認する</p>
            <Separator />
            <p>ポイントと金額の両方をそのまま確認できます。</p>
          </CardContent>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-3 gap-2 p-3">
          <div className="rounded-2xl bg-slate-50 p-2 text-center">
            <div className="text-[10px] text-slate-500">単価</div>
            <div className="mt-1 text-sm font-bold">{formatCurrency(toNumber(unitPrice))}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2 text-center">
            <div className="text-[10px] text-slate-500">総額</div>
            <div className="mt-1 text-sm font-bold">{formatCurrency(totalPay)}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2 text-center">
            <div className="text-[10px] text-slate-500">件数</div>
            <div className="mt-1 text-sm font-bold">{transfers.length}件</div>
          </div>
        </div>
      </div>
    </div>
  );
}
