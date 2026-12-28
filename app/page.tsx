'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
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
  Hotel,
} from 'lucide-react';
import { fetchGames, type Game, type TicketSale } from '@/lib/supabase';
import { getStadiumHotelLink } from '@/lib/affiliate';
import { getTeamTheme, TEAM_THEMES, CENTRAL_VISITOR_LEGEND_IDS } from '@/lib/teams';
import { SiteFooter } from '@/components/SiteFooter';

// ============================================================
// 定数・ユーティリティ
// ============================================================

const MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
const WEEKDAYS = ['日','月','火','水','木','金','土'];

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
 * 試合日が今日より過去（終了済み・過去予定）かを判定する
 */
function isPastGame(game: Game, todayStr: string): boolean {
  return game.game_date < todayStr;
}

// ============================================================
// チケット発売バッジ
// ============================================================

function isNoSpectatorsSale(sale: TicketSale | null | undefined): boolean {
  return Boolean(sale?.title.includes('無観客'));
}

function getTicketStatus(sale: TicketSale | null): {
  label: string; color: string;
} | null {
  if (!sale) return null;
  if (isNoSpectatorsSale(sale)) return { label: '無観客開催', color: 'slate' };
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
  if (status.color === 'slate') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-300">
        {status.label}
      </span>
    );
  }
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

/** カレンダーセル用のコンパクトなチケット状態表示 */
function MiniTicketStatus({ sale }: { sale: TicketSale | null }) {
  if (!sale) return null;
  if (isNoSpectatorsSale(sale)) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 truncate">
        <span className="truncate">無観客開催</span>
      </span>
    );
  }
  const now = new Date();
  const saleDate = new Date(sale.sale_date);
  if (now >= saleDate) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 truncate">
        <Ticket className="h-3 w-3 shrink-0" />
        <span className="truncate">発売中</span>
      </span>
    );
  }
  const m = saleDate.getMonth() + 1;
  const d = saleDate.getDate();
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 truncate">
      <Clock className="h-3 w-3 shrink-0 text-amber-500" />
      <span className="truncate">発売前 {m}/{d}〜</span>
    </span>
  );
}

// ============================================================
// ホーム/アウェイ＋球場バッジ（主催球団カラー連動）
// ============================================================

function HostStadiumBadge({
  game,
  compact = false,
}: {
  game: Game;
  compact?: boolean;
}) {
  const hostTheme = getTeamTheme(game.home_team.id);
  const sideLabel = game.is_home ? 'HOME' : 'AWAY';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-black leading-none tracking-tight max-w-full ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs'
      }`}
      style={{
        backgroundColor: hostTheme.badgeBg,
        color: hostTheme.badgeText,
      }}
    >
      <span className="shrink-0">{sideLabel}</span>
      <span className="opacity-50">|</span>
      <span className="truncate">{game.stadium.short_name}</span>
    </span>
  );
}

// ============================================================
// 凡例（カラーガイド）
// ============================================================

function CalendarLegend() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-y-1.5 gap-x-3 px-1 pb-2 mb-2 border-b border-slate-100 text-[11px] text-slate-600">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {/* HOME */}
        <span className="inline-flex items-center gap-1.5 font-bold text-neutral-800">
          <span
            className="inline-block h-3.5 w-3.5 rounded-sm border border-yellow-300"
            style={{ backgroundColor: '#FEFCE8', borderLeft: '3px solid #FFE201' }}
          />
          HOME（阪神主催）
        </span>

        <span className="text-slate-300 hidden sm:inline">|</span>

        {/* ビジター遠征（球団カラー） */}
        <span className="text-[10px] font-semibold text-slate-400">AWAY遠征:</span>
        {CENTRAL_VISITOR_LEGEND_IDS.map((teamId) => {
          const t = TEAM_THEMES[teamId];
          return (
            <span key={teamId} className="inline-flex items-center gap-1 font-medium text-slate-600">
              <span
                className="inline-block h-3 w-1.5 rounded-full"
                style={{ backgroundColor: t.primary }}
              />
              {t.label}
            </span>
          );
        })}
        <span className="inline-flex items-center gap-1 font-medium text-slate-500">
          <span className="inline-block h-3 w-1.5 rounded-full bg-slate-700" />
          パ・他
        </span>
      </div>

      {/* 過去日程 */}
      <span className="inline-flex items-center gap-1.5 text-slate-400">
        <span className="inline-block h-3 w-3 rounded-sm bg-slate-100 border border-slate-200" />
        終了した日程
      </span>
    </div>
  );
}

// ============================================================
// 試合詳細モーダル
// ============================================================

function GameModal({
  game,
  onClose,
}: {
  game: Game | null;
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

  const isPast = game ? isPastGame(game, getTodayDateStr()) : false;
  const isNoSpectators = game ? isNoSpectatorsSale(game.ticket_sale) : false;
  const hostTheme = game ? getTeamTheme(game.home_team.id) : null;

  return (
    // @ts-ignore closedby は実験的属性
    <dialog ref={dialogRef} closedby="any" className="w-[92vw] max-w-md md:max-w-lg rounded-2xl bg-neutral-900 border border-neutral-800 text-white shadow-2xl m-auto p-0 overflow-hidden">
      {game && hostTheme && (
        <div>
          {/* 主催球団カラーのトップアクセントバー */}
          <div className="h-1.5 w-full" style={{ backgroundColor: hostTheme.primary }} />

          <div className="p-6">
            {/* ヘッダー */}
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <p className="text-xs text-slate-400 font-medium mb-1.5">{formatDate(game.game_date)}</p>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <HostStadiumBadge game={game} />
                </div>
                <h2 className="text-xl font-black text-white mt-1">
                  {game.is_home ? 'VS' : '@'} {game.opponent.name}
                </h2>
              </div>
              <button
                onClick={() => dialogRef.current?.close()}
                className="shrink-0 rounded-full p-2 text-slate-400 hover:bg-neutral-800 hover:text-white transition-colors"
                aria-label="閉じる"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 試合情報 */}
            <div className="space-y-3 mb-5">
              <div className="flex items-center gap-2 text-sm text-slate-200">
                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{game.game_time ? `試合開始 ${game.game_time}` : '試合開始時間 未定'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-200">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: hostTheme.darkAccentText }} />
                <span className="font-semibold text-white">{game.stadium.name}</span>
                <span
                  className="ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold border"
                  style={{
                    backgroundColor: hostTheme.darkTagBg,
                    borderColor: hostTheme.darkTagBorder,
                    color: hostTheme.darkAccentText,
                  }}
                >
                  {game.stadium.short_name}
                </span>
              </div>
            </div>

          {/* 過去試合の案内 */}
          {isPast && (
            <div className="mb-5 rounded-xl bg-neutral-800/70 border border-neutral-700/60 px-4 py-3 text-center">
              <p className="text-xs font-medium text-slate-400">この試合の日程は終了しました</p>
            </div>
          )}

          {/* チケット発売状況（当日・未来の試合のみ） */}
          {!isPast && game.ticket_sale && (
            <div className="mb-5 rounded-xl bg-neutral-800/80 border border-neutral-700/60 p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                チケット発売情報
              </p>
              <p className="text-sm font-bold text-white mb-2">{game.ticket_sale.title}</p>
              <TicketBadge sale={game.ticket_sale} />
            </div>
          )}

          {/* チケット購入リンク（当日・未来かつ有観客の試合のみ） */}
          {!isPast && !isNoSpectators && (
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
                  style={
                    link.isPrimary
                      ? {
                          backgroundColor: hostTheme.badgeBg,
                          color: hostTheme.badgeText,
                        }
                      : undefined
                  }
                  className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                    link.isPrimary
                      ? 'font-black shadow-sm border border-white/15 hover:opacity-90 active:scale-[0.99]'
                      : 'font-semibold bg-neutral-800 text-slate-200 hover:bg-neutral-700 border border-neutral-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="leading-snug">{link.label}</div>
                    {link.note && (
                      <p className="text-[11px] font-medium opacity-80 mt-0.5 leading-snug">
                        {link.note}
                      </p>
                    )}
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 opacity-75" />
                </a>
              ))}
            </div>
          )}

          {/* 周辺ホテル予約・遠征サポート（楽天トラベル連携・URL設定済み＆有観客の試合のみ表示） */}
          {!isNoSpectators && (() => {
            const hotelInfo = getStadiumHotelLink(game.stadium.id);
            if (!hotelInfo) return null;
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
                  rel="noopener noreferrer sponsored"
                  className="group block w-full rounded-xl border border-neutral-700 bg-neutral-800/60 hover:bg-neutral-800 hover:border-blue-400 p-3.5 transition-all shadow-sm hover:shadow"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                        <span>{game.stadium.short_name}周辺のホテルを探す</span>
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
  onClick,
}: {
  game: Game;
  onClick: () => void;
}) {
  const todayStr = getTodayDateStr();
  const isMuted = isPastGame(game, todayStr);
  const hostTheme = getTeamTheme(game.home_team.id);

  return (
    <button
      onClick={onClick}
      style={!isMuted ? { borderLeftColor: hostTheme.primary } : undefined}
      className={`w-full text-left rounded-xl border p-2.5 sm:p-3 shadow-xs hover:shadow-md transition-all active:scale-[0.98] group ${
        isMuted
          ? 'bg-slate-50/70 border-slate-200/60 opacity-50 hover:opacity-80'
          : game.is_home
            ? 'bg-yellow-50/90 border-yellow-300/80 border-l-4 hover:border-yellow-400'
            : 'bg-white border-slate-200/90 border-l-4 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* 日付 */}
        <div
          className={`shrink-0 w-12 h-12 rounded-lg flex flex-col items-center justify-center ${
            isMuted
              ? 'bg-slate-100 text-slate-400 font-medium'
              : game.is_home
                ? 'bg-[#FFE201] text-neutral-950 font-black'
                : 'bg-slate-100 text-neutral-800 font-black'
          }`}
        >
          <span className="text-xl leading-none">{game.game_date.split('-')[2]}</span>
          <span className="text-[11px] leading-none mt-0.5">
            {MONTHS[Number(game.game_date.split('-')[1]) - 1]}
          </span>
        </div>

        {/* 試合情報 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            {!isMuted && <HostStadiumBadge game={game} compact />}
            <span className={`text-base sm:text-lg truncate ${isMuted ? 'text-slate-500 font-bold' : 'text-neutral-900 font-black'}`}>
              vs {game.opponent.short_name}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 font-medium">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {game.stadium.short_name}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {game.game_time ? `${game.game_time}〜` : '時間未定'}
            </span>
            {isMuted && <span className="text-xs text-slate-400">日程終了</span>}
          </div>
          {!isMuted && game.ticket_sale && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <TicketBadge sale={game.ticket_sale} />
            </div>
          )}
        </div>

        <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-neutral-700 transition-colors shrink-0" />
      </div>
    </button>
  );
}

// ============================================================
// カレンダー表示
// ============================================================

function CalendarView({
  games,
  year,
  month,
  onGameClick,
}: {
  games: Game[];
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
      <div className="grid grid-cols-7 mb-1 border-b border-slate-100 pb-0.5">
        {WEEKDAYS.map((wd, i) => (
          <div key={wd} className={`text-center text-xs md:text-sm font-bold py-1 md:py-1.5 ${
            i === 0 ? 'text-rose-500' : i === 6 ? 'text-blue-500' : 'text-slate-600'
          }`}>
            {wd}
          </div>
        ))}
      </div>

      {/* グリッド */}
      <div className="grid grid-cols-7 gap-1 md:gap-1.5">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="min-h-[3.5rem] md:min-h-[5.5rem] bg-slate-50/40 rounded-lg border border-slate-100/60" />;

          const dateStr  = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayGames = gamesByDate.get(dateStr) ?? [];
          const isToday  = isSameDate(dateStr, today);
          const dow      = (startDow + day - 1) % 7;
          const isSun    = dow === 0;
          const isSat    = dow === 6;

          const primaryGame = dayGames[0];
          const isDayMuted  = dayGames.length > 0 && dayGames.every((g) => isPastGame(g, todayStr));
          const isHomeDay   = Boolean(primaryGame?.is_home);
          const hostTheme   = primaryGame ? getTeamTheme(primaryGame.home_team.id) : null;

          // マス全体の背景・枠線スタイル
          const cellStyleClass =
            dayGames.length === 0
              ? 'bg-white border-slate-100'
              : isDayMuted
                ? 'bg-slate-50/80 border-slate-200/70 opacity-50 hover:opacity-80'
                : isHomeDay
                  ? 'bg-yellow-50/90 border-yellow-300/80 border-l-4 hover:shadow-md hover:border-yellow-400'
                  : 'bg-white border-slate-200/90 border-l-4 hover:shadow-md hover:border-slate-300';

          const leftAccentStyle =
            !isDayMuted && hostTheme ? { borderLeftColor: hostTheme.primary } : undefined;

          return (
            <button
              key={dateStr}
              onClick={() => dayGames.length > 0 && onGameClick(dayGames[0])}
              disabled={dayGames.length === 0}
              style={leftAccentStyle}
              className={`
                relative flex flex-col items-stretch justify-start gap-1.5 rounded-lg p-1 sm:p-1.5 min-h-[3.5rem] md:min-h-[5.5rem]
                border transition-all text-left overflow-hidden
                ${dayGames.length > 0 ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default'}
                ${isToday ? 'ring-2 ring-neutral-900 ring-offset-1 z-10' : ''}
                ${cellStyleClass}
              `}
              aria-label={primaryGame ? `${dateStr} ${primaryGame.opponent.name}戦` : undefined}
            >
              {/* 上段：日付番号 + HOME/AWAY球場バッジ（PC表示） */}
              <div className="flex items-center justify-between gap-1 w-full">
                <span className={`text-xs md:text-sm font-bold leading-none shrink-0 ${
                  isToday
                    ? 'flex h-5 w-5 md:h-6 md:w-6 items-center justify-center rounded-full bg-[#FFE201] text-neutral-950 font-black shadow-xs'
                    : isDayMuted
                      ? 'text-slate-400 font-medium'
                      : isSun ? 'text-rose-500'
                      : isSat ? 'text-blue-600'
                      : 'text-neutral-700'
                }`}>
                  {day}
                </span>

                {/* PC表示：主催球団カラー連動の HOME|甲子園 / AWAY|神宮 バッジ */}
                {primaryGame && !isDayMuted && (
                  <span className="hidden md:inline-flex max-w-[80%]">
                    <HostStadiumBadge game={primaryGame} compact />
                  </span>
                )}
              </div>

              {/* 中・下段：試合情報 */}
              {dayGames.length > 0 && (
                <div className="w-full space-y-1">
                  {dayGames.slice(0, 2).map((g) => {
                    const isMuted = isPastGame(g, todayStr);
                    const gHostTheme = getTeamTheme(g.home_team.id);

                    return (
                      <div key={g.id} className="w-full">
                        {/* スマホ表示（コンパクト＋文字大きめ） */}
                        <div className="md:hidden flex flex-col gap-0.5">
                          {!isMuted && (
                            <span
                              className="inline-block w-fit rounded px-1 py-[1px] text-[9px] font-black leading-none"
                              style={{
                                backgroundColor: gHostTheme.badgeBg,
                                color: gHostTheme.badgeText,
                              }}
                            >
                              {g.is_home ? 'H' : 'A'}
                            </span>
                          )}
                          <span className={`text-[11px] leading-tight truncate ${
                            isMuted ? 'text-slate-400 font-medium' : 'text-neutral-900 font-black'
                          }`}>
                            {g.opponent.short_name.slice(0, 4)}
                          </span>
                        </div>

                        {/* PC表示（視認性アップ：大きめ対戦相手 + 時間 + チケット状態） */}
                        <div className="hidden md:block space-y-0.5">
                          <div className="flex items-baseline justify-between gap-1 min-w-0">
                            <span className={`text-sm leading-tight truncate ${
                              isMuted ? 'text-slate-500 font-semibold' : 'text-neutral-900 font-black'
                            }`}>
                              vs {g.opponent.short_name}
                            </span>
                            {!isMuted && (
                              <span className={`text-xs font-bold shrink-0 ${
                                g.game_time ? 'text-slate-600' : 'text-slate-400'
                              }`}>
                                {g.game_time ?? '未定'}
                              </span>
                            )}
                          </div>

                          {isMuted ? (
                            <p className="text-[11px] text-slate-400 font-medium">日程終了</p>
                          ) : g.ticket_sale ? (
                            <div>
                              <MiniTicketStatus sale={g.ticket_sale} />
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500 font-medium truncate">{g.stadium.short_name}</p>
                          )}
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
// メインページ
// ============================================================

type ViewMode = 'list' | 'calendar';

export default function HomePage() {
  // ── 試合データ ──────────────────────────────────────────────
  const [games,   setGames]   = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  // ── UI状態 ─────────────────────────────────────────────────
  const [viewMode,       setViewMode]       = useState<ViewMode>('calendar');
  const [selectedGame,   setSelectedGame]   = useState<Game | null>(null);
  const [selectedYear,   setSelectedYear]   = useState<number>(new Date().getFullYear());
  const [selectedMonth,  setSelectedMonth]  = useState<number>(new Date().getMonth() + 1);

  // スマホ幅（768px未満）で開いたときは初期表示をリスト形式にする
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) {
      setViewMode('list');
    }
  }, []);

  // ── 試合データ初期取得 ────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const data = await fetchGames();
        setGames(data);

        // 今日以降の最初の試合月に自動フォーカス
        // 今後の試合がない場合（シーズンオフ・過去データのみ）は最新月にフォールバック
        const todayStr = getTodayDateStr();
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

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50/70">
      {/* ヘッダー（白ベース＋タイガースイエローアクセント） */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 shadow-xs">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 py-3 md:py-3.5 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
            <img
              src="/icon.png"
              alt="阪神チケットナビ ロゴ"
              width={40}
              height={40}
              className="shrink-0 h-9 w-9 md:h-10 md:w-10 rounded-lg shadow-xs border border-neutral-800/80 object-cover"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base md:text-lg font-black text-neutral-950 leading-tight tracking-tight truncate group-hover:text-neutral-700 transition-colors">
                阪神チケットナビ
              </h1>
              <p className="text-[10px] md:text-xs font-medium text-slate-500 tracking-wide truncate">
                阪神タイガース 試合日程・チケット＆遠征ナビ
              </p>
            </div>
          </Link>

          <div className="shrink-0 flex items-center gap-2 sm:gap-3">
            {/* PC表示：観戦・遠征ガイドへのヘッダー導線 */}
            <Link
              href="/guide"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-3.5 py-2 text-xs md:text-sm font-black text-[#FFE201] hover:bg-neutral-800 transition-colors shadow-xs"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>遠征・観戦ガイド</span>
            </Link>

            {/* 表示切り替えトグル */}
            <div className="shrink-0 flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-200/70">
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs md:text-sm font-bold transition-all ${
                  viewMode === 'calendar' ? 'bg-white text-neutral-950 shadow-xs' : 'text-slate-500 hover:text-neutral-900'
                }`}
                aria-pressed={viewMode === 'calendar'}
              >
                <CalendarDays className="h-3.5 w-3.5 md:h-4 md:w-4" />
                カレンダー
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs md:text-sm font-bold transition-all ${
                  viewMode === 'list' ? 'bg-white text-neutral-950 shadow-xs' : 'text-slate-500 hover:text-neutral-900'
                }`}
                aria-pressed={viewMode === 'list'}
              >
                <List className="h-3.5 w-3.5 md:h-4 md:w-4" />
                リスト
              </button>
            </div>
          </div>
        </div>

        {/* モバイル表示：観戦・遠征ガイドへのコンパクトなサブナビ */}
        <nav
          aria-label="ページ切り替え"
          className="md:hidden border-t border-slate-100 bg-slate-50/90"
        >
          <div className="mx-auto max-w-6xl px-3 py-1.5 grid grid-cols-2 gap-1.5">
            <span
              aria-current="page"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FFE201] px-2.5 py-1.5 text-xs font-black text-neutral-950"
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>試合日程</span>
            </span>
            <Link
              href="/guide"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-black text-neutral-900 hover:border-neutral-400 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-neutral-700" />
              <span>遠征・観戦ガイド</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-6 py-4 md:py-6">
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

        {/* 月ナビゲーション */}
        {!loading && availableMonths.length > 0 && (
          <div className="mb-4 md:mb-6 bg-white/70 backdrop-blur-xs p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <MonthTabs
              availableMonths={availableMonths}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChange={handleMonthChange}
            />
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
          <div className="rounded-2xl bg-white shadow-sm border border-slate-200/90 p-2 sm:p-3 md:p-4 transition-all">
            <CalendarLegend />
            <CalendarView
              games={monthGames}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-2.5">
                {monthGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    onClick={() => handleGameClick(game)}
                  />
                ))}
              </div>
            )
        )}

      </main>

      {/* フッター */}
      {!loading && <SiteFooter />}

      {/* 試合詳細モーダル */}
      <GameModal
        game={selectedGame}
        onClose={handleModalClose}
      />
    </div>
  );
}
