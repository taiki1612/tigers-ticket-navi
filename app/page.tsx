'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  List,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Clock,
  X,
  AlertCircle,
} from 'lucide-react';
import { fetchGames, type Game, type TicketSale } from '@/lib/supabase';
import { getStadiumHotelLink } from '@/lib/affiliate';
import { getTeamTheme, TEAM_THEMES, CENTRAL_VISITOR_LEGEND_IDS } from '@/lib/teams';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

// ============================================================
// 定数・ユーティリティ
// ============================================================

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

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
  return `${y}年${String(m).padStart(2, '0')}月${String(d).padStart(2, '0')}日（${day}）`;
}

function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const day = WEEKDAYS[date.getDay()];
  return `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}(${day})`;
}

/** ローカルタイム基準の今日の日付文字列（"YYYY-MM-DD"）を返す */
function getTodayDateStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** 試合日が今日より過去（終了済み・過去予定）かを判定する */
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
  label: string;
  variant: 'onsale' | 'upcoming' | 'muted';
} | null {
  if (!sale) return null;
  if (isNoSpectatorsSale(sale)) return { label: '無観客開催', variant: 'muted' };
  const now = new Date();
  const saleDate = new Date(sale.sale_date);
  if (now >= saleDate) return { label: '発売中', variant: 'onsale' };
  const diffDays = Math.ceil((saleDate.getTime() - now.getTime()) / 86400000);
  const mm = String(saleDate.getMonth() + 1).padStart(2, '0');
  const dd = String(saleDate.getDate()).padStart(2, '0');
  const hh = String(saleDate.getHours()).padStart(2, '0');
  const mn = String(saleDate.getMinutes()).padStart(2, '0');
  return { label: `あと${diffDays}日 (${mm}/${dd} ${hh}:${mn}〜)`, variant: 'upcoming' };
}

function TicketBadge({ sale }: { sale: TicketSale | null }) {
  const status = getTicketStatus(sale);
  if (!status) return null;

  if (status.variant === 'muted') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-medium text-[#71717A] border border-[#E4E4E7]">
        {status.label}
      </span>
    );
  }

  if (status.variant === 'onsale') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#065F46]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" aria-hidden="true" />
        {status.label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-medium text-[#18181B] border border-[#E4E4E7] tabular-mono">
      {status.label}
    </span>
  );
}

/** カレンダーセル3行目用のコンパクトなチケット状態表示 */
function CellFooterStatus({
  game,
  isMuted,
}: {
  game: Game;
  isMuted: boolean;
}) {
  if (isMuted) {
    return <span className="text-[11px] text-[#71717A] truncate">日程終了</span>;
  }

  const sale = game.ticket_sale;
  if (sale) {
    if (isNoSpectatorsSale(sale)) {
      return (
        <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-medium text-[#71717A] truncate max-w-full">
          無観客開催
        </span>
      );
    }

    const now = new Date();
    const saleDate = new Date(sale.sale_date);
    if (now >= saleDate) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46] truncate max-w-full">
          <span className="h-1.5 w-1.5 rounded-full bg-[#065F46] shrink-0" aria-hidden="true" />
          発売中
        </span>
      );
    }

    const m = String(saleDate.getMonth() + 1).padStart(2, '0');
    const d = String(saleDate.getDate()).padStart(2, '0');
    return (
      <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-medium text-[#18181B] tabular-mono truncate max-w-full">
        発売前 {m}/{d}〜
      </span>
    );
  }

  return (
    <span className="text-[11px] text-[#71717A] truncate">
      {game.stadium.short_name}
    </span>
  );
}

// ============================================================
// HOME / AWAY バッジ（HOME=黄背景黒文字 / AWAY=白背景グレー文字）
// ============================================================

function SideStadiumBadge({
  game,
  compact = false,
  showStadium = true,
}: {
  game: Game;
  compact?: boolean;
  showStadium?: boolean;
}) {
  const sideLabel = game.is_home ? 'HOME' : 'AWAY';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold leading-none max-w-full ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      } ${
        game.is_home
          ? 'bg-[#FFE201] text-[#09090B]'
          : 'bg-white text-[#52525B] border border-[#E4E4E7]'
      }`}
    >
      <span className="shrink-0">{sideLabel}</span>
      {showStadium && (
        <>
          <span className="opacity-40">|</span>
          <span className="truncate">{game.stadium.short_name}</span>
        </>
      )}
    </span>
  );
}

// ============================================================
// 凡例（カラーガイド）
// ============================================================

function CalendarLegend() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-4 pb-3 mb-3 border-b border-[#E4E4E7] text-[11px] text-[#52525B]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-[#FFE201] px-2 py-0.5 text-[10px] font-semibold text-[#09090B]">
            HOME
          </span>
          <span>阪神主催</span>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-white border border-[#E4E4E7] px-2 py-0.5 text-[10px] font-semibold text-[#52525B]">
            AWAY
          </span>
          <span>ビジター</span>
        </span>

        <span className="text-[#E4E4E7] hidden sm:inline">|</span>

        <span className="text-[#71717A]">左ライン（対戦相手）:</span>
        {CENTRAL_VISITOR_LEGEND_IDS.map((teamId) => {
          const t = TEAM_THEMES[teamId];
          return (
            <span key={teamId} className="inline-flex items-center gap-1 text-[#52525B]">
              <span
                className="inline-block h-3 w-1 rounded-full"
                style={{ backgroundColor: t.primary }}
              />
              {t.label}
            </span>
          );
        })}
        <span className="inline-flex items-center gap-1 text-[#71717A]">
          <span className="inline-block h-3 w-1 rounded-full bg-[#18181B]" />
          パ・他
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" aria-hidden="true" />
          発売中
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#71717A]">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#F4F4F5] border border-[#E4E4E7]" />
          終了した試合
        </span>
      </div>
    </div>
  );
}

// ============================================================
// 試合詳細モーダル（白背景・角丸12px・Level 5 影）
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
  const opponentTheme = game ? getTeamTheme(game.opponent.id) : null;

  return (
    // @ts-ignore closedby は実験的属性
    <dialog
      ref={dialogRef}
      closedby="any"
      className="w-[96vw] sm:w-[92vw] max-w-lg rounded-xl bg-white text-[#09090B] shadow-level-5 m-auto p-0 overflow-hidden"
    >
      {game && opponentTheme && (
        <div>
          {/* 対戦相手カラーのトップライン */}
          <div className="h-1 w-full" style={{ backgroundColor: opponentTheme.primary }} />

          {/* モーダルヘッダー */}
          <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#E4E4E7] flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="tabular-mono text-xs font-medium text-[#52525B]">
                  {formatDate(game.game_date)}
                </span>
                <SideStadiumBadge game={game} />
              </div>
              <h2 className="text-xl font-bold tracking-[-0.015em] leading-[1.3] text-[#09090B]">
                {game.is_home ? 'vs' : '@'} {game.opponent.name}
              </h2>
            </div>
            <button
              onClick={() => dialogRef.current?.close()}
              className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] transition-colors duration-150 -mr-2 -mt-1"
              aria-label="閉じる"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* モーダル本文 */}
          <div className="p-5 sm:p-6 space-y-5 max-h-[78dvh] overflow-y-auto">
            {/* 試合日時・球場 */}
            <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-[#09090B]">
                <Clock className="h-4 w-4 text-[#71717A] shrink-0" />
                <span className="tabular-mono font-medium">
                  {game.game_time ? `試合開始 ${game.game_time}` : '試合開始時間 未定'}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[#09090B]">
                <MapPin className="h-4 w-4 text-[#71717A] shrink-0" />
                <span className="font-medium">{game.stadium.name}</span>
                <span className="ml-auto shrink-0 rounded-full bg-white border border-[#E4E4E7] px-2.5 py-0.5 text-xs font-medium text-[#52525B]">
                  {game.stadium.short_name}
                </span>
              </div>
            </div>

            {/* 過去試合の案内 */}
            {isPast && (
              <div className="rounded-lg bg-[#F4F4F5] border border-[#E4E4E7] px-4 py-3 text-center">
                <p className="text-xs font-medium text-[#52525B]">
                  この試合の日程は終了しました
                </p>
              </div>
            )}

            {/* チケット発売状況（当日・未来の試合のみ） */}
            {!isPast && game.ticket_sale && (
              <div className="rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#52525B]">
                  チケット発売情報
                </p>
                <p className="text-sm font-semibold text-[#09090B]">
                  {game.ticket_sale.title}
                </p>
                <div>
                  <TicketBadge sale={game.ticket_sale} />
                </div>
              </div>
            )}

            {/* チケット購入リンク（黒のピル型ボタン） */}
            {!isPast && !isNoSpectators && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#52525B]">
                  公式チケット購入サイト
                </p>
                <div className="space-y-2.5">
                  {game.ticket_links.map((link) => (
                    <div key={link.url} className="space-y-1">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center justify-between gap-3 rounded-full px-5 py-3 min-h-[44px] text-sm transition-colors duration-150 ${
                          link.isPrimary
                            ? 'bg-[#0A0A0A] text-white font-medium hover:bg-[#27272A]'
                            : 'bg-white text-[#09090B] font-medium border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:border-[#18181B]'
                        }`}
                      >
                        <span className="truncate">{link.label}</span>
                        <ExternalLink className="h-4 w-4 shrink-0 opacity-80" />
                      </a>
                      {link.note && (
                        <p className="px-3 text-[11px] leading-relaxed text-[#71717A]">
                          {link.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 周辺ホテル検索ボタン（黄色のピル型ボタン + PR表記） */}
            {!isNoSpectators && (() => {
              const hotelInfo = getStadiumHotelLink(game.stadium.id);
              if (!hotelInfo) return null;
              return (
                <div className="pt-4 border-t border-[#E4E4E7] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#52525B]">
                      球場周辺の宿泊・ホテル予約
                    </p>
                    {!game.is_home && (
                      <span className="rounded-full bg-[#FEFCE8] border border-[#FDE047] px-2 py-0.5 text-[11px] font-medium text-[#09090B]">
                        遠征におすすめ
                      </span>
                    )}
                  </div>

                  <a
                    href={hotelInfo.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="flex items-center justify-between gap-3 w-full rounded-full bg-[#FFE201] text-[#0A0A0A] hover:bg-[#F5D800] border border-[#EAB308]/30 px-5 py-3 min-h-[44px] text-sm font-semibold transition-colors duration-150"
                  >
                    <span className="truncate">
                      {game.stadium.short_name}周辺のホテルを探す
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>

                  <p className="px-1 text-[11px] text-[#71717A]">
                    PR・{hotelInfo.serviceName}（対象エリア：{hotelInfo.areaText}）
                  </p>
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
// リスト表示：試合行カード（モバイル1列・1行で視認しやすく）
// ============================================================

function GameListRow({
  game,
  onClick,
}: {
  game: Game;
  onClick: () => void;
}) {
  const todayStr = getTodayDateStr();
  const isMuted = isPastGame(game, todayStr);
  const isToday = game.game_date === todayStr;
  const opponentTheme = getTeamTheme(game.opponent.id);

  return (
    <button
      onClick={onClick}
      style={!isMuted ? { borderLeftColor: opponentTheme.primary } : undefined}
      className={`w-full text-left rounded-lg border px-3.5 py-3 min-h-[56px] shadow-level-1 transition-colors duration-150 group ${
        isMuted
          ? 'bg-white border-[#E4E4E7] opacity-[0.55] hover:opacity-80'
          : isToday
            ? 'bg-[#FEFCE8] border-[#FDE047] border-l-4 hover:border-[#18181B]'
            : 'bg-white border-[#E4E4E7] border-l-4 hover:bg-[#FAFAFA] hover:border-[#18181B]'
      }`}
    >
      {/* 1行目：日付・HOME/AWAY・対戦相手・球場・開始時刻 */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="tabular-mono text-xs sm:text-sm font-bold text-[#09090B] shrink-0">
          {formatShortDate(game.game_date)}
        </span>

        <SideStadiumBadge game={game} compact showStadium={false} />

        <span className="text-sm font-semibold text-[#09090B] truncate min-w-0">
          vs {game.opponent.short_name}
        </span>

        <span className="text-xs text-[#52525B] truncate hidden min-[420px]:inline">
          {game.stadium.short_name}
        </span>

        <span className="ml-auto tabular-mono text-xs text-[#52525B] shrink-0">
          {game.game_time ?? '未定'}
        </span>

        <ChevronRight className="h-4 w-4 text-[#A1A1AA] group-hover:text-[#09090B] transition-colors duration-150 shrink-0" />
      </div>

      {/* 補足行：極小幅の球場名またはチケット発売状態・終了ラベル */}
      {(isMuted || game.ticket_sale) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 pl-0.5">
          <span className="text-[11px] text-[#71717A] min-[420px]:hidden">
            {game.stadium.short_name}
          </span>
          {isMuted ? (
            <span className="text-[11px] text-[#71717A]">日程終了</span>
          ) : (
            <TicketBadge sale={game.ticket_sale} />
          )}
        </div>
      )}
    </button>
  );
}

// ============================================================
// カレンダー表示（7列グリッド・1セル3行）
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
  const lastDay = new Date(year, month, 0);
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
      <div className="grid grid-cols-7 mb-1.5 border-b border-[#E4E4E7] pb-1.5">
        {WEEKDAYS.map((wd, i) => (
          <div
            key={wd}
            className={`text-center text-xs font-semibold py-1 ${
              i === 0 ? 'text-red-600' : i === 6 ? 'text-[#52525B]' : 'text-[#52525B]'
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* グリッド */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {cells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-[4.5rem] sm:min-h-[5.75rem] lg:min-h-[6.25rem] bg-[#FAFAFA] rounded-lg border border-[#E4E4E7]/60"
              />
            );
          }

          const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayGames = gamesByDate.get(dateStr) ?? [];
          const isToday = isSameDate(dateStr, today);
          const dow = (startDow + day - 1) % 7;
          const isSun = dow === 0;

          const primaryGame = dayGames[0];
          const isDayMuted =
            dayGames.length > 0 && dayGames.every((g) => isPastGame(g, todayStr));
          const opponentTheme = primaryGame
            ? getTeamTheme(primaryGame.opponent.id)
            : null;

          const cellSurfaceClass =
            dayGames.length === 0
              ? isToday
                ? 'bg-[#FEFCE8] border-[#FDE047]'
                : 'bg-white border-[#E4E4E7]'
              : isDayMuted
                ? 'bg-white border-[#E4E4E7] opacity-[0.55] hover:opacity-80'
                : isToday
                  ? 'bg-[#FEFCE8] border-[#FDE047] border-l-4 hover:border-[#18181B]'
                  : 'bg-white border-[#E4E4E7] border-l-4 hover:bg-[#FAFAFA] hover:border-[#A1A1AA]';

          const leftAccentStyle =
            !isDayMuted && opponentTheme
              ? { borderLeftColor: opponentTheme.primary }
              : undefined;

          return (
            <button
              key={dateStr}
              onClick={() => dayGames.length > 0 && onGameClick(dayGames[0])}
              disabled={dayGames.length === 0}
              style={leftAccentStyle}
              className={`relative flex flex-col justify-between rounded-lg p-1.5 lg:p-2 min-h-[4.5rem] sm:min-h-[5.75rem] lg:min-h-[6.25rem] border transition-colors duration-150 text-left overflow-hidden ${
                dayGames.length > 0 ? 'cursor-pointer' : 'cursor-default'
              } ${isToday ? 'ring-1 ring-[#18181B]' : ''} ${cellSurfaceClass}`}
              aria-label={
                primaryGame ? `${dateStr} ${primaryGame.opponent.name}戦` : undefined
              }
            >
              {/* 1行目：日付（モノスペース・太字）＋ HOME/AWAY 球場バッジ */}
              <div className="flex items-center justify-between gap-1 w-full">
                <span
                  className={`tabular-mono text-xs font-bold leading-none shrink-0 ${
                    isToday
                      ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFE201] text-[#09090B]'
                      : isDayMuted
                        ? 'text-[#71717A]'
                        : isSun
                          ? 'text-red-600'
                          : 'text-[#09090B]'
                  }`}
                >
                  {day}
                </span>

                {primaryGame && (
                  <span className="hidden sm:inline-flex max-w-[78%]">
                    <SideStadiumBadge game={primaryGame} compact />
                  </span>
                )}
              </div>

              {/* 2行目 & 3行目 */}
              {primaryGame && (
                <div className="w-full space-y-1 mt-1">
                  {/* モバイル極小でカレンダーに手動切替した場合のコンパクト表示 */}
                  <div className="sm:hidden space-y-0.5">
                    <span
                      className={`inline-block rounded-full px-1.5 py-[1px] text-[9px] font-semibold leading-none ${
                        primaryGame.is_home
                          ? 'bg-[#FFE201] text-[#09090B]'
                          : 'bg-white text-[#52525B] border border-[#E4E4E7]'
                      }`}
                    >
                      {primaryGame.is_home ? 'H' : 'A'}
                    </span>
                    <div className="text-[11px] font-semibold text-[#09090B] truncate">
                      {primaryGame.opponent.short_name.slice(0, 4)}
                    </div>
                  </div>

                  {/* タブレット・PC表示（2行目：vs 対戦相手 + 開始時刻 / 3行目：球場名または発売中バッジ） */}
                  <div className="hidden sm:block space-y-1">
                    <div className="flex items-baseline justify-between gap-1 min-w-0">
                      <span className="text-xs lg:text-[13px] font-semibold text-[#09090B] truncate">
                        vs {primaryGame.opponent.short_name}
                      </span>
                      <span className="tabular-mono text-[11px] text-[#52525B] shrink-0">
                        {primaryGame.game_time ?? '未定'}
                      </span>
                    </div>

                    <div className="flex items-center min-w-0">
                      <CellFooterStatus game={primaryGame} isMuted={isDayMuted} />
                    </div>
                  </div>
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
// 月タブナビゲーション（ピル型・アクティブのみ黄色）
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
    activeRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: 'smooth',
    });
  }, [selectedYear, selectedMonth]);

  return (
    <div
      className="flex gap-1.5 overflow-x-auto pb-1"
      style={{ scrollbarWidth: 'none' }}
      role="tablist"
      aria-label="月選択"
    >
      {availableMonths.map(({ year, month }) => {
        const isActive = year === selectedYear && month === selectedMonth;
        return (
          <button
            key={`${year}-${month}`}
            ref={isActive ? activeRef : undefined}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(year, month)}
            className={`shrink-0 rounded-full px-4 min-h-[44px] sm:min-h-[36px] text-sm tabular-mono transition-colors duration-150 ${
              isActive
                ? 'bg-[#FFE201] text-[#09090B] font-semibold border border-[#EAB308]/40'
                : 'bg-white text-[#52525B] font-medium border border-[#E4E4E7] hover:border-[#A1A1AA] hover:text-[#09090B]'
            }`}
          >
            {year !== new Date().getFullYear() ? `${year}/` : ''}
            {month}月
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
    <div className="animate-pulse space-y-2.5">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-lg bg-white border border-[#E4E4E7] p-4"
        >
          <div className="h-5 w-16 rounded bg-[#F4F4F5]" />
          <div className="h-5 w-28 rounded bg-[#F4F4F5]" />
          <div className="ml-auto h-4 w-12 rounded bg-[#F4F4F5]" />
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
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  // モバイル（< 600px）では初期表示をリスト形式に切り替え
  useEffect(() => {
    if (window.matchMedia('(max-width: 599px)').matches) {
      setViewMode('list');
    }
  }, []);

  // 試合データ初期取得
  useEffect(() => {
    (async () => {
      try {
        const data = await fetchGames();
        setGames(data);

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

  const availableMonths = (() => {
    const seen = new Set<string>();
    const result: Array<{ year: number; month: number }> = [];
    games.forEach((g) => {
      const { year, month } = getYearMonth(g.game_date);
      const key = `${year}-${month}`;
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ year, month });
      }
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

  const handleGameClick = useCallback((game: Game) => setSelectedGame(game), []);
  const handleModalClose = useCallback(() => setSelectedGame(null), []);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAFAFA]">
      <SiteHeader activePath="/" />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
        {/* ページ見出し ＋ 表示切替 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] leading-[1.25] text-[#09090B]">
              試合日程・チケット情報
            </h1>
            <p className="mt-1.5 text-sm text-[#52525B] leading-[1.6]">
              阪神タイガースの試合日程、一般発売状況、球場別の公式チケット購入先をまとめて確認できます。
            </p>
          </div>

          <div className="shrink-0 inline-flex items-center gap-1 rounded-md bg-[#F4F4F5] p-1 border border-[#E4E4E7] self-start sm:self-auto">
            <button
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-3 min-h-[38px] sm:min-h-[34px] text-xs sm:text-sm font-medium transition-colors duration-150 ${
                viewMode === 'calendar'
                  ? 'bg-white text-[#09090B] shadow-level-1 font-semibold'
                  : 'text-[#52525B] hover:text-[#09090B]'
              }`}
              aria-pressed={viewMode === 'calendar'}
            >
              <CalendarDays className="h-4 w-4" />
              <span>カレンダー</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-3 min-h-[38px] sm:min-h-[34px] text-xs sm:text-sm font-medium transition-colors duration-150 ${
                viewMode === 'list'
                  ? 'bg-white text-[#09090B] shadow-level-1 font-semibold'
                  : 'text-[#52525B] hover:text-[#09090B]'
              }`}
              aria-pressed={viewMode === 'list'}
            >
              <List className="h-4 w-4" />
              <span>リスト</span>
            </button>
          </div>
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-lg bg-white border border-red-200 p-4 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">データ取得エラー</p>
              <p className="text-xs">{error}</p>
            </div>
          </div>
        )}

        {/* 月タブ */}
        {!loading && availableMonths.length > 0 && (
          <div className="mb-6">
            <MonthTabs
              availableMonths={availableMonths}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChange={handleMonthChange}
            />
          </div>
        )}

        {/* 月見出しと前後月ナビゲーション */}
        {!loading && availableMonths.length > 0 && (
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                const idx = availableMonths.findIndex(
                  (m) => m.year === selectedYear && m.month === selectedMonth
                );
                if (idx > 0) {
                  handleMonthChange(availableMonths[idx - 1].year, availableMonths[idx - 1].month);
                }
              }}
              disabled={
                availableMonths[0]?.year === selectedYear &&
                availableMonths[0]?.month === selectedMonth
              }
              className="inline-flex items-center gap-1 rounded-md bg-white border border-[#E4E4E7] px-3 min-h-[44px] sm:min-h-[36px] text-xs sm:text-sm font-medium text-[#09090B] hover:bg-[#F4F4F5] hover:border-[#18181B] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150"
              aria-label="前月"
            >
              <ChevronLeft className="h-4 w-4 text-[#52525B]" />
              <span className="hidden sm:inline">前月</span>
            </button>

            <h2 className="tabular-mono text-lg sm:text-[22px] font-bold tracking-[-0.015em] text-[#09090B]">
              {selectedYear}年 {selectedMonth}月
            </h2>

            <button
              onClick={() => {
                const idx = availableMonths.findIndex(
                  (m) => m.year === selectedYear && m.month === selectedMonth
                );
                if (idx < availableMonths.length - 1) {
                  handleMonthChange(availableMonths[idx + 1].year, availableMonths[idx + 1].month);
                }
              }}
              disabled={
                availableMonths.at(-1)?.year === selectedYear &&
                availableMonths.at(-1)?.month === selectedMonth
              }
              className="inline-flex items-center gap-1 rounded-md bg-white border border-[#E4E4E7] px-3 min-h-[44px] sm:min-h-[36px] text-xs sm:text-sm font-medium text-[#09090B] hover:bg-[#F4F4F5] hover:border-[#18181B] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150"
              aria-label="翌月"
            >
              <span className="hidden sm:inline">翌月</span>
              <ChevronRight className="h-4 w-4 text-[#52525B]" />
            </button>
          </div>
        )}

        {/* ローディング */}
        {loading && <Skeleton />}

        {/* カレンダー表示 */}
        {!loading && viewMode === 'calendar' && (
          <div className="rounded-lg bg-white border border-[#E4E4E7] shadow-level-1 p-3 sm:p-4">
            <CalendarLegend />
            <CalendarView
              games={monthGames}
              year={selectedYear}
              month={selectedMonth}
              onGameClick={handleGameClick}
            />
          </div>
        )}

        {/* リスト表示（モバイル1列 / PC2列） */}
        {!loading && viewMode === 'list' && (
          monthGames.length === 0 ? (
            <div className="rounded-lg bg-white border border-[#E4E4E7] py-16 text-center text-sm text-[#71717A]">
              この月の試合はありません
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              {monthGames.map((game) => (
                <GameListRow
                  key={game.id}
                  game={game}
                  onClick={() => handleGameClick(game)}
                />
              ))}
            </div>
          )
        )}

        {/* ガイド記事への導線セクション */}
        {!loading && (
          <section className="mt-10 sm:mt-14">
            <div className="rounded-lg bg-white border border-[#E4E4E7] shadow-level-1 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#18181B] transition-colors duration-150">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B]">
                  <BookOpen className="h-3.5 w-3.5 text-[#09090B]" />
                  <span>2027年シーズン対応</span>
                </div>
                <h2 className="text-lg sm:text-[20px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
                  観戦・遠征ガイドを読む
                </h2>
                <p className="text-sm text-[#52525B] leading-[1.6]">
                  公式チケットの買い方や、甲子園・京セラ・セ・パ遠征球場のアクセスと宿泊エリアをまとめています。
                </p>
              </div>
              <Link
                href="/guide"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-[#0A0A0A] text-white hover:bg-[#27272A] px-4 py-2.5 min-h-[44px] sm:min-h-[40px] text-sm font-medium transition-colors duration-150"
              >
                <span>遠征ガイド一覧へ</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}
      </main>

      {!loading && <SiteFooter />}

      {/* 試合詳細モーダル */}
      <GameModal game={selectedGame} onClose={handleModalClose} />
    </div>
  );
}
