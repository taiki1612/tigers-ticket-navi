'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  List,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Ticket,
  MapPin,
  Clock,
  X,
  AlertCircle,
  RefreshCw,
  Lock,
  Hotel,
  Trophy,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { fetchGames, type Game, type TicketSale } from '@/lib/supabase';
import type { GameResult, GameStatus } from '@/lib/supabase-admin';
import { getStadiumHotelLink } from '@/lib/affiliate';

// ============================================================
// 定数・ユーティリティ
// ============================================================

const MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
const WEEKDAYS = ['日','月','火','水','木','金','土'];
const HANSHIN_ID = 'T';

/** ライブゲームの自動更新間隔（ms） */
const LIVE_POLL_INTERVAL = 60_000; // 1分

function getYearMonth(dateStr: string): { year: number; month: number } {
  const [y, m] = dateStr.split('-').map(Number);
  return { year: y, month: m };
}

function isSameDate(a: string, b: Date): boolean {
  const [ay, am, ad] = a.split('-').map(Number);
  return ay === b.getFullYear() && am === b.getMonth() + 1 && ad === b.getDate();
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const day = WEEKDAYS[date.getDay()];
  return `${y}年${m}月${d}日（${day}）`;
}

/** ローカルタイム基準の今日の日付文字列（"YYYY-MM-DD"）を返す */
function getTodayDateStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * 終了した試合や、日付が過ぎた未実施の試合（CS早期決着による開催消滅など）を
 * 目立たない表示（トーンダウン）にするかどうかを判定する
 */
function isGameMuted(game: Game, result: GameResult | undefined, todayStr: string): boolean {
  if (result?.status === 'final' || result?.status === 'cancelled') return true;
  if (result?.status === 'in_progress' || result?.status === 'postponed') return false;
  return game.game_date < todayStr;
}

// ============================================================
// チケット発売バッジ
// ============================================================

function getTicketStatus(sale: TicketSale | null): {
  label: string; color: string;
} | null {
  if (!sale) return null;
  const now = new Date();
  const saleDate = new Date(sale.sale_date);
  if (now >= saleDate) return { label: '発売中', color: 'emerald' };
  const diffDays = Math.ceil((saleDate.getTime() - now.getTime()) / 86400000);
  const mm = String(saleDate.getMonth() + 1).padStart(2, '0');
  const dd = String(saleDate.getDate()).padStart(2, '0');
  const hh = String(saleDate.getHours()).padStart(2, '0');
  const mn = String(saleDate.getMinutes()).padStart(2, '0');
  return { label: `あと${diffDays}日 (${mm}/${dd} ${hh}:${mn}〜)`, color: 'amber' };
}

function TicketBadge({ sale }: { sale: TicketSale | null }) {
  const status = getTicketStatus(sale);
  if (!status) return null;
  if (status.color === 'emerald') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
        <Ticket className="h-3 w-3" />
        {status.label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
      <Clock className="h-3 w-3" />
      {status.label}
    </span>
  );
}

// ============================================================
// ホーム/アウェイバッジ
// ============================================================

function HomeAwayBadge({ isHome }: { isHome: boolean }) {
  if (isHome) {
    return (
      <span className="rounded-sm bg-yellow-400 px-1.5 py-0.5 text-[10px] font-black text-neutral-950 leading-none">
        HOME
      </span>
    );
  }
  return (
    <span className="rounded-sm bg-slate-500 px-1.5 py-0.5 text-[10px] font-black text-white leading-none">
      AWAY
    </span>
  );
}

// ============================================================
// スコア・試合結果表示
// ============================================================

/** 阪神視点での勝敗を計算 */
function calcWinLoss(
  game: Game,
  result: GameResult
): 'win' | 'loss' | 'draw' | null {
  if (result.status !== 'final') return null;
  if (result.home_score === null || result.visitor_score === null) return null;

  const tigersScore = game.is_home ? result.home_score : result.visitor_score;
  const opponentScore = game.is_home ? result.visitor_score : result.home_score;

  if (tigersScore > opponentScore) return 'win';
  if (tigersScore < opponentScore) return 'loss';
  return 'draw';
}

/** 阪神のスコアと相手スコアを返す */
function getScores(
  game: Game,
  result: GameResult
): { tigers: number | null; opponent: number | null } {
  return {
    tigers:   game.is_home ? result.home_score : result.visitor_score,
    opponent: game.is_home ? result.visitor_score : result.home_score,
  };
}

/** 勝敗バッジ */
function WinLossBadge({ wl }: { wl: 'win' | 'loss' | 'draw' | null }) {
  if (!wl) return null;
  if (wl === 'win') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-black text-white">
        <Trophy className="h-3 w-3" />
        勝利
      </span>
    );
  }
  if (wl === 'loss') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-black text-white">
        <TrendingDown className="h-3 w-3" />
        敗戦
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-400 px-2.5 py-0.5 text-[11px] font-black text-white">
      <Minus className="h-3 w-3" />
      引分
    </span>
  );
}

/** スコア表示（大きめ） */
function ScoreDisplay({ game, result }: { game: Game; result: GameResult }) {
  const { tigers, opponent } = getScores(game, result);
  const wl = calcWinLoss(game, result);

  if (result.status === 'postponed') {
    return (
      <div className="rounded-xl bg-neutral-800 border border-neutral-700 px-4 py-3 text-center">
        <p className="text-sm font-bold text-slate-300">⚡ 中止</p>
      </div>
    );
  }

  if (result.status === 'in_progress') {
    return (
      <div className="rounded-xl bg-yellow-950/40 border border-yellow-600/50 px-4 py-3">
        <div className="flex items-center justify-between mb-1">
          <span className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            試合中
            {result.current_inning && (
              <span className="text-slate-400">
                {result.current_inning}回{result.is_top_inning ? '表' : '裏'}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-0.5">阪神</p>
            <p className="text-3xl font-black text-white">
              {tigers ?? '-'}
            </p>
          </div>
          <span className="text-xl font-black text-slate-500">-</span>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-0.5">相手</p>
            <p className="text-3xl font-black text-white">
              {opponent ?? '-'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (result.status === 'final' && tigers !== null && opponent !== null) {
    return (
      <div className={`rounded-xl px-4 py-3 ${
        wl === 'win' ? 'bg-blue-950/40 border border-blue-800/60'
        : wl === 'loss' ? 'bg-rose-950/40 border border-rose-800/60'
        : 'bg-neutral-800 border border-neutral-700'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-400">試合終了</span>
          <WinLossBadge wl={wl} />
        </div>
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-0.5">阪神</p>
            <p className={`text-3xl font-black ${wl === 'win' ? 'text-blue-400' : wl === 'loss' ? 'text-rose-400' : 'text-slate-200'}`}>
              {tigers}
            </p>
          </div>
          <span className="text-xl font-black text-slate-500">-</span>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-0.5">相手</p>
            <p className="text-3xl font-black text-slate-200">{opponent}</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/** カードやカレンダーセル用のコンパクトスコア表示 */
function ScoreChip({ game, result }: { game: Game; result: GameResult | undefined }) {
  if (!result) return null;

  if (result.status === 'postponed') {
    return (
      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 rounded px-1">
        中止
      </span>
    );
  }

  if (result.status === 'in_progress') {
    const { tigers, opponent } = getScores(game, result);
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-600 bg-rose-50 rounded px-1 py-0.5">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse inline-block" />
        {tigers ?? '-'}-{opponent ?? '-'}
        {result.current_inning && <span className="text-slate-400">{result.current_inning}回</span>}
      </span>
    );
  }

  if (result.status === 'final' && result.home_score !== null) {
    const { tigers, opponent } = getScores(game, result);
    const wl = calcWinLoss(game, result);
    return (
      <span className={`text-[10px] font-black rounded px-1 py-0.5 ${
        wl === 'win'  ? 'bg-blue-100 text-blue-700'
        : wl === 'loss' ? 'bg-rose-100 text-rose-700'
        : 'bg-slate-100 text-slate-600'
      }`}>
        {wl === 'win' ? '○' : wl === 'loss' ? '●' : '△'}{tigers}-{opponent}
      </span>
    );
  }

  return null;
}

// ============================================================
// 試合詳細モーダル
// ============================================================

function GameModal({
  game,
  result,
  onClose,
}: {
  game: Game | null;
  result: GameResult | undefined;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (game) {
      dialog.showModal();

      // closedby="any" 非対応ブラウザ（Safari等）向けフォールバック
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const handleBackdrop = (e: MouseEvent) => {
          if (e.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const inside =
            rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
            rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
          if (!inside) dialog.close();
        };
        dialog.addEventListener('click', handleBackdrop);
        return () => dialog.removeEventListener('click', handleBackdrop);
      }
    } else {
      if (dialog.open) dialog.close();
    }
  }, [game]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = () => onClose();
    dialog.addEventListener('close', handler);
    return () => dialog.removeEventListener('close', handler);
  }, [onClose]);

  return (
    // @ts-ignore closedby は実験的属性
    <dialog ref={dialogRef} closedby="any" className="w-[92vw] max-w-md md:max-w-lg rounded-2xl bg-neutral-900 border border-neutral-800 text-white shadow-2xl m-auto p-0">
      {game && (
        <div className="p-6">
          {/* ヘッダー */}
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <p className="text-xs text-slate-400 font-medium mb-1">{formatDate(game.game_date)}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <HomeAwayBadge isHome={game.is_home} />
                <h2 className="text-xl font-black text-white">
                  {game.is_home ? 'VS' : '@'} {game.opponent.name}
                </h2>
              </div>
            </div>
            <button
              onClick={() => dialogRef.current?.close()}
              className="shrink-0 rounded-full p-2 text-slate-400 hover:bg-neutral-800 hover:text-white transition-colors"
              aria-label="閉じる"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* スコア / 試合結果 */}
          {result && (
            <div className="mb-5">
              <ScoreDisplay game={game} result={result} />
            </div>
          )}

          {/* 試合情報 */}
          <div className="space-y-3 mb-5">
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <Clock className="h-4 w-4 text-slate-400 shrink-0" />
              <span>試合開始 {game.game_time}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{game.stadium.name}</span>
              <span className="ml-auto shrink-0 rounded-full bg-neutral-800 border border-neutral-700 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                {game.stadium.short_name}
              </span>
            </div>
          </div>

          {/* チケット発売状況（未来の試合のみ） */}
          {game.ticket_sale && result?.status === 'scheduled' || !result ? (
            <div className="mb-5 rounded-xl bg-neutral-800/80 border border-neutral-700/60 p-4">
              {game.ticket_sale && (
                <>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                    チケット発売情報
                  </p>
                  <p className="text-sm font-bold text-white mb-2">{game.ticket_sale.title}</p>
                  <TicketBadge sale={game.ticket_sale} />
                </>
              )}
            </div>
          ) : null}

          {/* チケット購入リンク（終了試合では非表示） */}
          {result?.status !== 'final' && result?.status !== 'postponed' && (
            <div className="space-y-2 mb-5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
                チケット購入
              </p>
              {game.ticket_links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                    link.isPrimary
                      ? 'bg-yellow-400 text-neutral-950 hover:bg-yellow-300 shadow-sm font-bold'
                      : 'bg-neutral-800 text-slate-200 hover:bg-neutral-700 border border-neutral-700'
                  }`}
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-4 w-4 opacity-70" />
                </a>
              ))}
            </div>
          )}

          {/* 周辺ホテル予約・遠征サポート（楽天トラベル連携） */}
          {(() => {
            const hotelInfo = getStadiumHotelLink(game.stadium.id, game.stadium.name);
            return (
              <div className="pt-4 border-t border-neutral-800">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                    <Hotel className="h-3.5 w-3.5 text-blue-400" />
                    <span>周辺の宿泊・ホテル予約</span>
                  </p>
                  {!game.is_home && (
                    <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-800/80 rounded-full px-2 py-0.5">
                      遠征応援におすすめ！
                    </span>
                  )}
                </div>

                <a
                  href={hotelInfo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block w-full rounded-xl border border-neutral-700 bg-neutral-800/60 hover:bg-neutral-800 hover:border-blue-400 p-3.5 transition-all shadow-sm hover:shadow"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                        <span>🏨 {game.stadium.short_name}周辺のホテルを探す</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 truncate">
                        {hotelInfo.areaText} （{hotelInfo.serviceName}）
                      </p>
                    </div>
                    <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-blue-400 bg-blue-950/60 group-hover:bg-blue-900 group-hover:text-blue-200 px-3 py-1.5 rounded-lg transition-colors border border-blue-900/80">
                      <span>検索</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </a>
              </div>
            );
          })()}
        </div>
      )}
    </dialog>
  );
}

// ============================================================
// リスト表示：試合カード
// ============================================================

function GameCard({
  game,
  result,
  onClick,
}: {
  game: Game;
  result: GameResult | undefined;
  onClick: () => void;
}) {
  const todayStr = getTodayDateStr();
  const isFinal = result?.status === 'final';
  const isMuted = isGameMuted(game, result, todayStr);
  const wl = isFinal ? calcWinLoss(game, result) : null;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] group ${
        isMuted
          ? 'bg-slate-50/50 border-slate-200/50 opacity-60 hover:opacity-100'
          : 'bg-white border-slate-200 hover:border-yellow-300'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* 日付 */}
        <div className={`shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center ${
          isMuted
            ? 'bg-slate-100 text-slate-400 font-medium'
            : game.is_home
              ? 'bg-yellow-400 text-neutral-950 font-black'
              : 'bg-slate-100 text-slate-700 font-black'
        }`}>
          <span className="text-lg leading-none">{game.game_date.split('-')[2]}</span>
          <span className="text-[10px] leading-none mt-0.5">
            {MONTHS[Number(game.game_date.split('-')[1]) - 1]}
          </span>
        </div>

        {/* 試合情報 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {!isMuted && <HomeAwayBadge isHome={game.is_home} />}
            <span className={`text-base truncate ${isMuted ? 'text-slate-500 font-bold' : 'text-neutral-900 font-black'}`}>
              vs {game.opponent.short_name}
            </span>
            {/* 勝敗バッジ（コンパクト） */}
            {wl && <WinLossBadge wl={wl} />}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {game.stadium.short_name}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {game.game_time}〜
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {/* スコアチップ */}
            <ScoreChip game={game} result={result} />
            {/* チケットバッジ（未来試合のみ） */}
            {(!result || result.status === 'scheduled') && !isMuted && (
              <TicketBadge sale={game.ticket_sale} />
            )}
          </div>
        </div>

        <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-yellow-500 transition-colors shrink-0" />
      </div>
    </button>
  );
}

// ============================================================
// カレンダー表示
// ============================================================

function CalendarView({
  games,
  results,
  year,
  month,
  onGameClick,
}: {
  games: Game[];
  results: Map<string, GameResult>;
  year: number;
  month: number;
  onGameClick: (g: Game) => void;
}) {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay  = new Date(year, month, 0);
  const startDow = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const gamesByDate = new Map<string, Game[]>();
  games.forEach((g) => {
    if (!gamesByDate.has(g.game_date)) gamesByDate.set(g.game_date, []);
    gamesByDate.get(g.game_date)!.push(g);
  });

  const cells: (number | null)[] = [
    ...Array(startDow).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = new Date();
  const todayStr = getTodayDateStr();

  return (
    <div className="select-none">
      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-7 mb-1 md:mb-2 border-b border-slate-100 pb-1">
        {WEEKDAYS.map((wd, i) => (
          <div key={wd} className={`text-center text-xs md:text-sm font-bold py-1.5 md:py-2.5 ${
            i === 0 ? 'text-rose-500' : i === 6 ? 'text-blue-500' : 'text-slate-600'
          }`}>
            {wd}
          </div>
        ))}
      </div>

      {/* グリッド */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="min-h-[3.8rem] md:min-h-[7rem] bg-slate-50/40 rounded-lg md:rounded-xl" />;

          const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayGames  = gamesByDate.get(dateStr) ?? [];
          const isToday   = isSameDate(dateStr, today);
          const dow       = (startDow + day - 1) % 7;
          const isSun     = dow === 0;
          const isSat     = dow === 6;

          // この日の試合結果（終了済み・過去日など目立たなくする対象があるか）
          const firstGame   = dayGames[0];
          const firstResult = firstGame ? results.get(firstGame.id) : undefined;
          const isDayMuted  = dayGames.length > 0 && dayGames.some((g) =>
            isGameMuted(g, results.get(g.id), todayStr)
          );

          // 背景色: 試合中 ＞ 終了・過去日（目立たない薄いグレー・透過） ＞ 中止 ＞ HOME ＞ AWAY ＞ なし
          const bg =
            firstResult?.status === 'in_progress' ? 'bg-amber-50/90 border-amber-300 ring-1 ring-amber-300'
            : isDayMuted ? 'bg-slate-50/60 border-slate-200/50 opacity-60 hover:opacity-100 transition-opacity'
            : firstResult?.status === 'postponed' ? 'bg-slate-100/60 border-slate-200'
            : dayGames.some((g) => g.is_home)  ? 'bg-yellow-50/90 border-yellow-200/70'
            : dayGames.some((g) => !g.is_home) ? 'bg-slate-50 border-slate-200/60'
            : 'border-slate-100 hover:bg-slate-50/50';

          return (
            <button
              key={dateStr}
              onClick={() => dayGames.length > 0 && onGameClick(dayGames[0])}
              disabled={dayGames.length === 0}
              className={`
                relative flex flex-col items-center md:items-stretch justify-start rounded-lg md:rounded-xl p-1 md:p-2 min-h-[3.8rem] md:min-h-[7rem]
                border transition-all text-left
                ${dayGames.length > 0 ? 'cursor-pointer hover:shadow-md hover:scale-[1.01] active:scale-95 md:active:scale-[0.99]' : 'cursor-default'}
                ${isToday ? 'ring-2 ring-yellow-400 ring-offset-1 md:ring-offset-2 z-10' : ''}
                ${bg}
              `}
              aria-label={dayGames.length > 0 ? `${dateStr} ${dayGames[0].opponent.name}戦` : undefined}
            >
              {/* 日付番号 */}
              <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-xs md:text-sm font-bold leading-none ${
                  isToday
                    ? 'flex h-5 w-5 md:h-6 md:w-6 items-center justify-center rounded-full bg-yellow-400 text-neutral-950 text-[11px] md:text-xs font-black shadow-xs'
                    : isDayMuted
                      ? 'text-slate-400 font-medium'
                      : isSun ? 'text-rose-500'
                      : isSat ? 'text-blue-500'
                      : 'text-neutral-700'
                }`}>
                  {day}
                </span>

                {/* PC表示時の追加バッジ（HOME/AWAY：終了・過去日の試合では目立たないよう非表示） */}
                {dayGames.length > 0 && !isDayMuted && (
                  <span className="hidden md:inline-block">
                    <HomeAwayBadge isHome={dayGames[0].is_home} />
                  </span>
                )}
              </div>

              {/* 試合インジケーター */}
              {dayGames.length > 0 && (
                <div className="w-full space-y-1">
                  {dayGames.slice(0, 2).map((g) => {
                    const r = results.get(g.id);
                    const cellWl = r ? calcWinLoss(g, r) : null;
                    const isGameFinal = r?.status === 'final';
                    const isMuted = isGameMuted(g, r, todayStr);
                    return (
                      <div
                        key={g.id}
                        className={`rounded md:rounded-md px-1 md:px-2 py-0.5 md:py-1 text-[9px] md:text-xs leading-tight text-center md:text-left truncate shadow-xs transition-colors ${
                          r?.status === 'in_progress' ? 'bg-rose-500 text-white animate-pulse font-black'
                          : isMuted
                            ? 'bg-slate-100 text-slate-400 font-medium border border-slate-200/80 shadow-none'
                          : r?.status === 'postponed' ? 'bg-slate-200/80 text-slate-500'
                          : g.is_home ? 'bg-yellow-400 text-neutral-950 font-black'
                          : 'bg-slate-600 text-white font-black'
                        }`}
                      >
                        {/* スマホ表示（超コンパクト） */}
                        <div className="md:hidden">
                          {r?.status === 'postponed' ? '中止'
                            : isGameFinal && r.home_score !== null
                              ? (() => {
                                  const { tigers, opponent } = getScores(g, r);
                                  return `${cellWl === 'win' ? '○' : cellWl === 'loss' ? '●' : '△'}${tigers}-${opponent}`;
                                })()
                            : r?.status === 'in_progress'
                              ? '●LIVE'
                            : g.opponent.short_name.slice(0, 4)}
                        </div>

                        {/* PC表示（リッチ情報：対戦相手 + スコア/開始時間） */}
                        <div className="hidden md:block">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate">
                              {g.opponent.short_name}
                            </span>
                            <span className={`shrink-0 ${isMuted ? 'font-medium' : 'font-bold'}`}>
                              {r?.status === 'postponed' ? '中止'
                                : isGameFinal && r.home_score !== null
                                  ? (() => {
                                      const { tigers, opponent } = getScores(g, r);
                                      return `${cellWl === 'win' ? '○' : cellWl === 'loss' ? '●' : '△'} ${tigers}-${opponent}`;
                                    })()
                                : r?.status === 'in_progress'
                                  ? '●速報'
                                : g.game_time}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] opacity-75 font-normal pt-0.5">
                            <span>{g.stadium.short_name}</span>
                            {!isMuted && <span>{g.is_home ? '主催' : '遠征'}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// 月タブナビゲーション
// ============================================================

function MonthTabs({
  availableMonths,
  selectedYear,
  selectedMonth,
  onChange,
}: {
  availableMonths: Array<{ year: number; month: number }>;
  selectedYear: number;
  selectedMonth: number;
  onChange: (year: number, month: number) => void;
}) {
  const activeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [selectedYear, selectedMonth]);

  return (
    <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
      {availableMonths.map(({ year, month }) => {
        const isActive = year === selectedYear && month === selectedMonth;
        return (
          <button
            key={`${year}-${month}`}
            ref={isActive ? activeRef : undefined}
            onClick={() => onChange(year, month)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
              isActive
                ? 'bg-yellow-400 text-neutral-950 shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-yellow-300'
            }`}
          >
            {year !== new Date().getFullYear() ? `${year}/` : ''}{month}月
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// ローディングスケルトン
// ============================================================

function Skeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <div className="h-14 w-14 rounded-xl bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// スコア更新ボタン
// ============================================================

function RefreshButton({
  onRefresh,
  loading,
  lastUpdated,
}: {
  onRefresh: () => void;
  loading: boolean;
  lastUpdated: Date | null;
}) {
  return (
    <div className="flex items-center gap-2">
      {lastUpdated && (
        <span className="text-[10px] text-slate-400">
          {lastUpdated.getHours().toString().padStart(2,'0')}:
          {lastUpdated.getMinutes().toString().padStart(2,'0')} 更新
        </span>
      )}
      <button
        onClick={onRefresh}
        disabled={loading}
        className="flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-yellow-400 hover:text-neutral-900 transition-all disabled:opacity-50"
        title="スコアを更新"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        スコア更新
      </button>
    </div>
  );
}

// ============================================================
// メインページ
// ============================================================

type ViewMode = 'list' | 'calendar';

export default function HomePage() {
  // ── 試合データ ──────────────────────────────────────────────
  const [games,   setGames]   = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  // ── スコアデータ（game_id → GameResult） ──────────────────
  const [results,       setResults]       = useState<Map<string, GameResult>>(new Map());
  const [scoresLoading, setScoresLoading] = useState(false);
  const [lastUpdated,   setLastUpdated]   = useState<Date | null>(null);
  /** スコア取得の非致命的エラーメッセージ（テーブル未作成など） */
  const [scoresWarning, setScoresWarning] = useState<string | null>(null);


  // ── UI状態 ─────────────────────────────────────────────────
  const [viewMode,       setViewMode]       = useState<ViewMode>('calendar');
  const [selectedGame,   setSelectedGame]   = useState<Game | null>(null);
  const [selectedYear,   setSelectedYear]   = useState<number>(new Date().getFullYear());
  const [selectedMonth,  setSelectedMonth]  = useState<number>(new Date().getMonth() + 1);

  // ── 試合データ初期取得 ────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const data = await fetchGames();
        setGames(data);

        // 今日以降の最初の試合月に自動フォーカス
        // 今後の試合がない場合（シーズンオフ・過去データのみ）は最新月にフォールバック
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        
        const upcoming = data.find((g) => g.game_date >= todayStr);
        const focusGame = upcoming ?? (data.length > 0 ? data[data.length - 1] : null);
        if (focusGame) {
          const { year, month } = getYearMonth(focusGame.game_date);
          setSelectedYear(year);
          setSelectedMonth(month);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : '不明なエラーが発生しました');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── スコアデータ取得 ──────────────────────────────────────
  const fetchScores = useCallback(async (year: number, month: number) => {
    setScoresLoading(true);
    setScoresWarning(null);
    try {
      const res = await fetch(`/api/scores?year=${year}&month=${month}`, { cache: 'no-store' });

      // レスポンスボディを先に読む（エラー時もメッセージを表示するため）
      let json: { results?: GameResult[]; warning?: string; error?: string; hint?: string } = {};
      try {
        json = await res.json();
      } catch {
        // JSONパース失敗
      }

      if (!res.ok) {
        // 500 の場合もクラッシュせず warning 表示に留める
        const msg = json.error ?? `スコアAPIエラー (HTTP ${res.status})`;
        const hint = json.hint ? `\n${json.hint}` : '';
        setScoresWarning(msg + hint);
        return;
      }

      const newMap = new Map<string, GameResult>();
      (json.results ?? []).forEach((r) => newMap.set(r.game_id, r));
      setResults(newMap);
      setLastUpdated(new Date());

      // APIからの warning（テーブル未作成など）を表示
      if (json.warning) setScoresWarning(json.warning);

    } catch (e) {
      console.error('[scores] 取得エラー:', e);
      setScoresWarning('スコアデータの取得に失敗しました。ネットワークを確認してください。');
    } finally {
      setScoresLoading(false);
    }
  }, []);

  // 月が変わったらスコア再取得
  useEffect(() => {
    if (!loading) fetchScores(selectedYear, selectedMonth);
  }, [selectedYear, selectedMonth, loading, fetchScores]);

  // ライブゲームがある場合は自動ポーリング
  useEffect(() => {
    const hasLive = Array.from(results.values()).some((r) => r.status === 'in_progress');
    if (!hasLive) return;

    const timer = setInterval(() => {
      fetchScores(selectedYear, selectedMonth);
    }, LIVE_POLL_INTERVAL);

    return () => clearInterval(timer);
  }, [results, selectedYear, selectedMonth, fetchScores]);

  // ── 月一覧 ───────────────────────────────────────────────
  const availableMonths = (() => {
    const seen = new Set<string>();
    const result: Array<{ year: number; month: number }> = [];
    games.forEach((g) => {
      const { year, month } = getYearMonth(g.game_date);
      const key = `${year}-${month}`;
      if (!seen.has(key)) { seen.add(key); result.push({ year, month }); }
    });
    return result;
  })();

  const monthGames = games.filter((g) => {
    const { year, month } = getYearMonth(g.game_date);
    return year === selectedYear && month === selectedMonth;
  });

  const handleMonthChange = useCallback((year: number, month: number) => {
    setSelectedYear(year);
    setSelectedMonth(month);
  }, []);

  const handleGameClick  = useCallback((game: Game) => setSelectedGame(game), []);
  const handleModalClose = useCallback(() => setSelectedGame(null), []);
  const handleRefresh    = useCallback(() => fetchScores(selectedYear, selectedMonth), [fetchScores, selectedYear, selectedMonth]);

  // 管理者向け：手動スクレイピング更新
  const [isUpdating, setIsUpdating] = useState(false);
  const handleAdminUpdate = async () => {
    const pwd = window.prompt('管理者パスワードを入力してください（.env.local の REFRESH_SECRET）:');
    if (!pwd) return;
    setIsUpdating(true);
    try {
      const res = await fetch('/api/scores/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-refresh-secret': pwd,
        },
        body: JSON.stringify({ year: selectedYear, month: selectedMonth }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(`更新失敗: ${data.error || 'パスワードが違うか、エラーが発生しました。'}`);
      } else {
        alert(`✅ 更新完了！\n${data.updated}件の試合結果をデータベースに保存しました。\n(取得: ${data.scraped}件)`);
        handleRefresh(); // 画面を再読み込み
      }
    } catch (e) {
      alert(`通信エラーが発生しました: ${String(e)}`);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-dvh bg-gradient-to-b from-yellow-50/70 via-white to-slate-50">
      {/* ヘッダー */}
      <header className="sticky top-0 z-40 bg-yellow-400 shadow-md">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-base sm:text-lg md:text-xl font-black text-neutral-950 leading-tight">
                ⚾ TIGERS TICKET NAVI
              </h1>
              <div className="flex items-center gap-2">
                <p className="text-[10px] md:text-xs font-semibold text-neutral-800 tracking-wide">
                  阪神タイガース 試合日程・チケット＆スコア速報
                </p>
                <button
                  onClick={handleAdminUpdate}
                  disabled={isUpdating}
                  className="p-1 sm:px-2 sm:py-0.5 text-[10px] font-bold text-yellow-800 bg-yellow-300/80 hover:bg-yellow-200 rounded flex items-center gap-1 transition-colors disabled:opacity-50"
                  title="管理者専用: データをスクレイピングして強制更新します"
                >
                  {isUpdating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Lock className="w-3 h-3" />}
                  <span className="hidden sm:inline">{isUpdating ? '更新中' : '管理者更新'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 表示切り替えトグル */}
          <div className="flex items-center gap-1 bg-yellow-300/70 rounded-xl p-1 md:p-1.5 shadow-inner">
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs md:text-sm font-bold transition-all ${
                viewMode === 'calendar' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-800 hover:text-neutral-950'
              }`}
              aria-pressed={viewMode === 'calendar'}
            >
              <CalendarDays className="h-3.5 w-3.5 md:h-4 md:w-4" />
              カレンダー
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs md:text-sm font-bold transition-all ${
                viewMode === 'list' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-800 hover:text-neutral-950'
              }`}
              aria-pressed={viewMode === 'list'}
            >
              <List className="h-3.5 w-3.5 md:h-4 md:w-4" />
              リスト
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-4 md:py-6">
        {/* メインエラー表示（試合データ取得失敗） */}
        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-200">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-1">データ取得エラー</p>
              <p className="text-xs">{error}</p>
            </div>
          </div>
        )}

        {/* スコア取得の非致命的警告（テーブル未作成・接続失敗など） */}
        {scoresWarning && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
            <div className="flex-1 min-w-0">
              <p className="font-bold mb-0.5 text-xs">スコア未取得</p>
              <p className="text-xs leading-relaxed whitespace-pre-line">{scoresWarning}</p>
            </div>
            <button
              onClick={() => setScoresWarning(null)}
              className="shrink-0 text-amber-400 hover:text-amber-600 transition-colors"
              aria-label="閉じる"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* 月ナビゲーション + スコア更新ボタン (スマホ:縦並び / PC:横並び) */}
        {!loading && availableMonths.length > 0 && (
          <div className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white/70 backdrop-blur-xs p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="overflow-hidden">
              <MonthTabs
                availableMonths={availableMonths}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                onChange={handleMonthChange}
              />
            </div>
            <div className="flex justify-end shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
              <RefreshButton
                onRefresh={handleRefresh}
                loading={scoresLoading}
                lastUpdated={lastUpdated}
              />
            </div>
          </div>
        )}

        {/* カレンダーモード時の月見出しナビ */}
        {viewMode === 'calendar' && !loading && (
          <div className="flex items-center justify-between mb-3 md:mb-5 px-1 sm:px-2">
            <button
              onClick={() => {
                const idx = availableMonths.findIndex((m) => m.year === selectedYear && m.month === selectedMonth);
                if (idx > 0) handleMonthChange(availableMonths[idx-1].year, availableMonths[idx-1].month);
              }}
              disabled={availableMonths[0]?.year === selectedYear && availableMonths[0]?.month === selectedMonth}
              className="flex items-center gap-1 rounded-full px-3 py-1.5 bg-white border border-slate-200 text-xs md:text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition shadow-xs"
              aria-label="前月"
            >
              <ChevronLeft className="h-4 w-4 text-slate-600" />
              <span className="hidden sm:inline">前月</span>
            </button>

            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
              <span>{selectedYear}年</span>
              <span className="text-yellow-600 bg-yellow-100 px-2.5 py-0.5 rounded-lg">{selectedMonth}月</span>
            </h2>

            <button
              onClick={() => {
                const idx = availableMonths.findIndex((m) => m.year === selectedYear && m.month === selectedMonth);
                if (idx < availableMonths.length - 1)
                  handleMonthChange(availableMonths[idx+1].year, availableMonths[idx+1].month);
              }}
              disabled={availableMonths.at(-1)?.year === selectedYear && availableMonths.at(-1)?.month === selectedMonth}
              className="flex items-center gap-1 rounded-full px-3 py-1.5 bg-white border border-slate-200 text-xs md:text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition shadow-xs"
              aria-label="翌月"
            >
              <span className="hidden sm:inline">翌月</span>
              <ChevronRight className="h-4 w-4 text-slate-600" />
            </button>
          </div>
        )}

        {/* ローディング */}
        {loading && <Skeleton />}

        {/* カレンダー表示 */}
        {!loading && viewMode === 'calendar' && (
          <div className="rounded-2xl bg-white shadow-sm border border-slate-200 p-2 sm:p-4 md:p-6 transition-all">
            <CalendarView
              games={monthGames}
              results={results}
              year={selectedYear}
              month={selectedMonth}
              onGameClick={handleGameClick}
            />
          </div>
        )}

        {/* リスト表示 (スマホ:1列 / PC:2列グリッド) */}
        {!loading && viewMode === 'list' && (
          monthGames.length === 0
            ? <p className="text-center py-16 text-slate-400 text-sm">この月の試合はありません</p>
            : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {monthGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    result={results.get(game.id)}
                    onClick={() => handleGameClick(game)}
                  />
                ))}
              </div>
            )
        )}

        {/* フッター */}
        {!loading && (
          <footer className="mt-12 pb-10 text-center text-xs text-slate-400 space-y-2">
            <div className="flex items-center justify-center gap-4 text-xs font-medium text-slate-500">
              <Link
                href="/privacy"
                className="hover:text-yellow-700 underline underline-offset-4 transition-colors"
              >
                プライバシーポリシー・免責事項
              </Link>
            </div>
            <p>このサイトは非公式のファンサイトです。</p>
            <p>
              公式情報は{' '}
              <a
                href="https://www.hanshintigers.jp/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-yellow-600"
              >
                阪神タイガース公式サイト
              </a>
              {' '}でご確認ください。
            </p>
          </footer>
        )}
      </main>

      {/* 試合詳細モーダル */}
      <GameModal
        game={selectedGame}
        result={selectedGame ? results.get(selectedGame.id) : undefined}
        onClose={handleModalClose}
      />
    </div>
  );
}
