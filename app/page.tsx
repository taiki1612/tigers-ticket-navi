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
import { fetchGames, type Game, type Stadium, type Team, type TicketSale } from '@/lib/supabase';
import { getStadiumHotelLink } from '@/lib/affiliate';
import { getStadiumGoogleMapsUrl } from '@/lib/stadium-maps';
import { getTeamTheme, TEAM_THEMES, CENTRAL_VISITOR_LEGEND_IDS } from '@/lib/teams';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

// ============================================================
// 定数・ユーティリティ
// ============================================================

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * カレンダーセル用の読める球場短縮名マップ
 * DBの値を変更せず、狭いセル幅でも「甲…」「S…」のように判読不能な省略が起きないようにする
 */
const CALENDAR_STADIUM_SHORT: Record<string, string> = {
  koshien: '甲子園',
  kyosera: '京セラD',
  tokyo: '東京D',
  jingu: '神宮',
  yokohama: '横浜',
  mazda: 'マツダ',
  nagoya: 'バンテリン',
  zozo: 'ZOZO',
  paypayd: 'PayPayD',
  rakuten: '楽天M',
  escon: 'エスコン',
  seibu: 'ベルーナ',
  kurashiki: '倉敷',
  kobe: 'ほっと神戸',
  amagasaki: 'SGL尼崎',
  okinawa: '那覇',
  shizuoka: '静岡',
  matsuyama: '松山',
  niigata: '新潟',
  urasoe: '浦添',
  ginowan: '宜野湾',
  nago: '名護',
  naruto: '鳴門',
};

/** カレンダーセル用の読める球団短縮名マップ */
const CALENDAR_TEAM_SHORT: Record<string, string> = {
  T: '阪神',
  G: '巨人',
  C: '広島',
  D: '中日',
  DB: 'DeNA',
  S: 'ヤクルト',
  H: 'ソフトバンク',
  Bu: 'オリックス',
  F: '日本ハム',
  M: 'ロッテ',
  L: '西武',
  E: '楽天',
  TBD: '未定',
};

function getCalendarStadiumLabel(stadium: Stadium): string {
  return CALENDAR_STADIUM_SHORT[stadium.id] ?? stadium.short_name;
}

function getCalendarTeamLabel(team: Team): string {
  return CALENDAR_TEAM_SHORT[team.id] ?? team.short_name;
}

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
// チケット発売バッジ（役割分離：無観客は明確な枠付きバッジ、終了は淡色化）
// ============================================================

function isNoSpectatorsSale(sale: TicketSale | null | undefined): boolean {
  return Boolean(sale?.title.includes('無観客'));
}

function getTicketStatus(sale: TicketSale | null): {
  label: string;
  variant: 'onsale' | 'upcoming' | 'nospectators';
} | null {
  if (!sale) return null;
  if (isNoSpectatorsSale(sale)) return { label: '無観客開催', variant: 'nospectators' };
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

  if (status.variant === 'nospectators') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-semibold text-[#18181B] border border-[#71717A]">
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

/** カレンダーセル3行目用の表示（終了・無観客・発売状態を明確に分離） */
function CellFooterStatus({
  game,
  isMuted,
  stadiumLabel,
}: {
  game: Game;
  isMuted: boolean;
  stadiumLabel: string;
}) {
  // 終了した試合はセル全体の淡色化＋「日程終了」で表現
  if (isMuted) {
    return <span className="text-[11px] font-medium text-[#52525B]">日程終了</span>;
  }

  const sale = game.ticket_sale;
  if (sale) {
    // 無観客開催はグレーアウトせず、明確な枠付きバッジで識別
    if (isNoSpectatorsSale(sale)) {
      return (
        <span className="inline-flex items-center rounded-full bg-[#F4F4F5] border border-[#71717A] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
          無観客開催
        </span>
      );
    }

    const now = new Date();
    const saleDate = new Date(sale.sale_date);
    if (now >= saleDate) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#065F46] shrink-0" aria-hidden="true" />
          発売中
        </span>
      );
    }

    const m = String(saleDate.getMonth() + 1).padStart(2, '0');
    const d = String(saleDate.getDate()).padStart(2, '0');
    return (
      <span className="inline-flex items-center rounded-full bg-[#F4F4F5] border border-[#E4E4E7] px-2 py-0.5 text-[10px] font-medium text-[#18181B] tabular-mono">
        発売前 {m}/{d}〜
      </span>
    );
  }

  return (
    <span className="text-[11px] font-medium text-[#52525B]">
      {stadiumLabel}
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
  stadiumLabel,
}: {
  game: Game;
  compact?: boolean;
  showStadium?: boolean;
  stadiumLabel?: string;
}) {
  const sideLabel = game.is_home ? 'HOME' : 'AWAY';
  const label = stadiumLabel ?? getCalendarStadiumLabel(game.stadium);

  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full font-semibold leading-none whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[9.5px]' : 'px-2.5 py-1 text-xs'
      } ${
        game.is_home
          ? 'bg-[#FFE201] text-[#09090B]'
          : 'bg-white text-[#3F3F46] border border-[#D4D4D8]'
      }`}
    >
      <span>{sideLabel}</span>
      {showStadium && (
        <>
          <span className="opacity-45">|</span>
          <span>{label}</span>
        </>
      )}
    </span>
  );
}

// ============================================================
// 凡例（2段構成で余白を取り、視認性と整理感を確保）
// ============================================================

function CalendarLegend() {
  return (
    <div className="space-y-2.5 pb-3.5 mb-3.5 border-b border-[#E4E4E7] text-xs text-[#3F3F46]">
      {/* 1段目：ホーム/アウェイ区分 ＋ チケット・試合状態 */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-[#FFE201] px-2 py-0.5 text-[10px] font-semibold text-[#09090B]">
              HOME
            </span>
            <span>阪神主催</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-white border border-[#D4D4D8] px-2 py-0.5 text-[10px] font-semibold text-[#3F3F46]">
              AWAY
            </span>
            <span>ビジター</span>
          </span>
        </div>

        <span className="hidden sm:inline text-[#E4E4E7]" aria-hidden="true">|</span>

        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" aria-hidden="true" />
            発売中
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] border border-[#71717A] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
            無観客開催
          </span>

          <span className="inline-flex items-center gap-1.5 text-[#3F3F46]">
            <span
              className="inline-block h-3 w-3 rounded-sm bg-[#E4E4E7] border border-[#71717A]"
              aria-hidden="true"
            />
            <span>終了した試合（淡色表示）</span>
          </span>
        </div>
      </div>

      {/* 2段目：左ライン（主催球団カラー） */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-[#52525B]">
        <span className="font-semibold text-[#3F3F46]">左ライン（主催球団）:</span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-3 w-1 rounded-full"
            style={{ backgroundColor: TEAM_THEMES.T.primary }}
          />
          <span>{TEAM_THEMES.T.label}</span>
        </span>
        {CENTRAL_VISITOR_LEGEND_IDS.map((teamId) => {
          const t = TEAM_THEMES[teamId];
          return (
            <span key={teamId} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-1 rounded-full"
                style={{ backgroundColor: t.primary }}
              />
              <span>{t.label}</span>
            </span>
          );
        })}
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-1 rounded-full bg-[#18181B]" />
          <span>パ・他</span>
        </span>
      </div>
    </div>
  );
}

// ============================================================
// 試合詳細モーダル（白背景・角丸12px・Level 5 影・高コントラスト）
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
    <dialog
      ref={dialogRef}
      closedby="any"
      className="w-[96vw] sm:w-[92vw] max-w-[640px] rounded-xl bg-white text-[#09090B] shadow-level-5 m-auto p-0 overflow-hidden"
    >
      {game && hostTheme && (
        <div>
          {/* 主催球団（ホームチーム）カラーのトップライン */}
          <div className="h-1 w-full" style={{ backgroundColor: hostTheme.primary }} />

          {/* モーダルヘッダー */}
          <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#E4E4E7] flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="tabular-mono text-xs font-semibold text-[#3F3F46]">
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
              className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-md text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] transition-colors duration-150 -mr-2 -mt-1"
              aria-label="閉じる"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* モーダル本文 */}
          <div className="p-5 sm:p-6 space-y-5 max-h-[78dvh] overflow-y-auto">
            {/* 試合日時・球場 */}
            <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#09090B]">
                <Clock className="h-4 w-4 text-[#52525B] shrink-0" />
                {game.game_time ? (
                  <span className="tabular-mono font-bold text-[#09090B]">
                    試合開始 {game.game_time}
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#09090B]">試合開始時間</span>
                    <span className="inline-flex items-center rounded-full bg-[#18181B] px-2.5 py-0.5 text-xs font-bold text-[#FFE201]">
                      未定
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5 text-[#09090B]">
                <MapPin className="h-4 w-4 text-[#52525B] shrink-0" />
                <a
                  href={getStadiumGoogleMapsUrl(game.stadium.id, game.stadium.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${game.stadium.name}をGoogleマップで開く`}
                  title="Googleマップで場所を見る"
                  className="inline-flex items-center gap-1 font-semibold text-[#09090B] underline decoration-[#A1A1AA] underline-offset-4 hover:text-[#0070F3] hover:decoration-[#0070F3] transition-colors duration-150 min-w-0"
                >
                  <span className="truncate">{game.stadium.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
                </a>
                <span className="ml-auto shrink-0 rounded-full bg-white border border-[#D4D4D8] px-2.5 py-0.5 text-xs font-medium text-[#3F3F46]">
                  {getCalendarStadiumLabel(game.stadium)}
                </span>
              </div>
            </div>

            {/* 過去試合の案内 */}
            {isPast && (
              <div className="rounded-lg bg-[#F4F4F5] border border-[#D4D4D8] px-4 py-3 text-center">
                <p className="text-[13px] font-medium text-[#3F3F46]">
                  この試合の日程は終了しました
                </p>
              </div>
            )}

            {/* チケット発売状況（当日・未来の試合のみ） */}
            {!isPast && game.ticket_sale && (
              <div className="rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#09090B]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3.5 w-[3px] rounded-full bg-[#FFE201]"
                  />
                  <span>チケット発売情報</span>
                </h3>
                <p className="text-sm font-semibold text-[#09090B]">
                  {game.ticket_sale.title}
                </p>
                <div>
                  <TicketBadge sale={game.ticket_sale} />
                </div>
              </div>
            )}

            {/* チケット購入リンク（すべて黒のピル型ボタンで統一・説明文は高コントラスト） */}
            {!isPast && !isNoSpectators && (
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#09090B]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3.5 w-[3px] rounded-full bg-[#0A0A0A]"
                  />
                  <span>公式チケット購入サイト</span>
                </h3>
                <div className="space-y-3">
                  {game.ticket_links.map((link) => (
                    <div key={link.url} className="space-y-1.5">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-full bg-[#0A0A0A] text-white font-semibold hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2 px-5 py-3 min-h-[44px] text-sm transition-colors duration-150"
                      >
                        <span className="truncate">{link.label}</span>
                        <ExternalLink className="h-4 w-4 shrink-0 opacity-85" />
                      </a>
                      {link.note && (
                        <p className="px-2 text-[13px] leading-relaxed text-[#3F3F46]">
                          {link.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 周辺ホテル検索ボタン（黄色のピル型ボタン + 高コントラスト PR 表記） */}
            {!isNoSpectators && (() => {
              const hotelInfo = getStadiumHotelLink(game.stadium.id, game.game_date);
              if (!hotelInfo) return null;
              return (
                <div className="pt-4 border-t border-[#E4E4E7] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#09090B]">
                      <span
                        aria-hidden="true"
                        className="inline-block h-3.5 w-[3px] rounded-full bg-[#FFE201]"
                      />
                      <span>球場周辺の宿泊・ホテル予約</span>
                    </h3>
                    {!game.is_home && (
                      <span className="rounded-full bg-[#FEFCE8] border border-[#EAB308] px-2.5 py-0.5 text-xs font-semibold text-[#09090B]">
                        遠征におすすめ
                      </span>
                    )}
                  </div>

                  <a
                    href={hotelInfo.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="flex items-center justify-between gap-3 w-full rounded-full bg-[#FFE201] text-[#0A0A0A] hover:bg-[#F5D800] border border-[#EAB308]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2 px-5 py-3 min-h-[44px] text-sm font-bold transition-colors duration-150"
                  >
                    <span className="truncate">
                      {getCalendarStadiumLabel(game.stadium)}周辺のホテルを探す
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>

                  <p className="px-1 text-[13px] leading-relaxed text-[#3F3F46]">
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
// リスト表示：試合行カード（モバイル1列・読みやすい詳細誘導）
// ============================================================

function GameListRow({
  game,
  isSelected,
  onClick,
}: {
  game: Game;
  isSelected: boolean;
  onClick: () => void;
}) {
  const todayStr = getTodayDateStr();
  const isMuted = isPastGame(game, todayStr);
  const isToday = game.game_date === todayStr;
  const hostTheme = getTeamTheme(game.home_team.id);
  const stadiumLabel = getCalendarStadiumLabel(game.stadium);
  const opponentLabel = getCalendarTeamLabel(game.opponent);

  return (
    <button
      onClick={onClick}
      style={!isMuted ? { borderLeftColor: hostTheme.primary } : undefined}
      className={`w-full text-left rounded-lg border px-4 py-3.5 min-h-[60px] shadow-level-1 transition-colors duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-1 ${
        isSelected
          ? 'bg-[#FEFCE8] border-[#18181B] border-l-4 ring-2 ring-[#FFE201]'
          : isMuted
            ? 'bg-[#FAFAFA] border-[#E4E4E7] opacity-[0.55] hover:opacity-80 hover:bg-[#F4F4F5]'
            : isToday
              ? 'bg-[#FEFCE8] border-[#FDE047] border-l-4 hover:border-[#18181B]'
              : 'bg-white border-[#E4E4E7] border-l-4 hover:bg-[#F4F4F5] hover:border-[#71717A]'
      }`}
    >
      {/* 1行目：日付・HOME/AWAY・対戦相手・開始時刻 */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <span className="tabular-mono text-xs sm:text-sm font-bold text-[#09090B] shrink-0">
          {formatShortDate(game.game_date)}
        </span>

        <SideStadiumBadge game={game} compact showStadium={false} />

        <span className="text-sm font-bold text-[#09090B] shrink-0">
          vs {opponentLabel}
        </span>

        <span className="ml-auto tabular-mono text-xs sm:text-sm shrink-0">
          {game.game_time ? (
            <span className="font-semibold text-[#3F3F46]">{game.game_time}</span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#18181B] px-2 py-0.5 text-[10px] font-bold text-[#FFE201]">
              未定
            </span>
          )}
        </span>
      </div>

      {/* 2行目：球場名・ステータスバッジ・詳細を見るリンク */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3F3F46]">
            <MapPin className="h-3.5 w-3.5 text-[#71717A] shrink-0" />
            <span>{stadiumLabel}</span>
          </span>
          {isMuted ? (
            <span className="text-xs font-medium text-[#52525B]">日程終了</span>
          ) : (
            game.ticket_sale && <TicketBadge sale={game.ticket_sale} />
          )}
        </div>

        <span className="shrink-0 inline-flex items-center gap-0.5 text-xs font-semibold text-[#3F3F46] group-hover:text-[#09090B] transition-colors duration-150">
          <span>詳細</span>
          <ChevronRight className="h-4 w-4 text-[#52525B] group-hover:translate-x-0.5 transition-transform duration-150" />
        </span>
      </div>
    </button>
  );
}

// ============================================================
// カレンダー表示（7列グリッド・文字切れゼロ・ホバー/選択/フォーカス明示）
// ============================================================

function CalendarView({
  games,
  year,
  month,
  activeGameId,
  onGameClick,
}: {
  games: Game[];
  year: number;
  month: number;
  activeGameId: string | null;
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
      {/* 曜日ヘッダー（日＝赤・土＝青・平日＝濃いグレー） */}
      <div className="grid grid-cols-7 mb-1.5 border-b border-[#E4E4E7] pb-1.5">
        {WEEKDAYS.map((wd, i) => (
          <div
            key={wd}
            className={`text-center text-xs font-bold py-1 ${
              i === 0
                ? 'text-red-600'
                : i === 6
                  ? 'text-blue-600'
                  : 'text-[#3F3F46]'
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
                className="min-h-[4.75rem] sm:min-h-[6rem] lg:min-h-[6.5rem] bg-[#FAFAFA] rounded-lg border border-[#E4E4E7]/60"
              />
            );
          }

          const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayGames = gamesByDate.get(dateStr) ?? [];
          const isToday = isSameDate(dateStr, today);
          const dow = (startDow + day - 1) % 7;
          const isSun = dow === 0;
          const isSat = dow === 6;

          const primaryGame = dayGames[0];
          const isDayMuted =
            dayGames.length > 0 && dayGames.every((g) => isPastGame(g, todayStr));
          const isSelected = Boolean(primaryGame && activeGameId === primaryGame.id);
          const hostTheme = primaryGame
            ? getTeamTheme(primaryGame.home_team.id)
            : null;
          const stadiumLabel = primaryGame
            ? getCalendarStadiumLabel(primaryGame.stadium)
            : '';
          const opponentLabel = primaryGame
            ? getCalendarTeamLabel(primaryGame.opponent)
            : '';
          const isLongTeamName = opponentLabel.length >= 5;

          const cellSurfaceClass =
            dayGames.length === 0
              ? isToday
                ? 'bg-[#FEFCE8] border-[#FDE047]'
                : 'bg-white border-[#E4E4E7]'
              : isSelected
                ? 'bg-[#FEFCE8] border-[#18181B] border-l-4 ring-2 ring-[#FFE201] z-10'
                : isDayMuted
                  ? 'bg-[#FAFAFA] border-[#E4E4E7] opacity-[0.55] hover:opacity-85 hover:bg-[#F4F4F5] hover:border-[#71717A]'
                  : isToday
                    ? 'bg-[#FEFCE8] border-[#FDE047] border-l-4 hover:bg-[#FEF9C3] hover:border-[#18181B]'
                    : 'bg-white border-[#E4E4E7] border-l-4 hover:bg-[#F4F4F5] hover:border-[#71717A]';

          const leftAccentStyle =
            !isDayMuted && hostTheme
              ? { borderLeftColor: hostTheme.primary }
              : undefined;

          return (
            <button
              key={dateStr}
              onClick={() => dayGames.length > 0 && onGameClick(dayGames[0])}
              disabled={dayGames.length === 0}
              style={leftAccentStyle}
              aria-pressed={dayGames.length > 0 ? isSelected : undefined}
              className={`relative min-w-0 flex flex-col justify-between rounded-lg px-1.5 py-1.5 min-h-[4.75rem] sm:min-h-[6rem] lg:min-h-[6.5rem] border transition-colors duration-150 text-left ${
                dayGames.length > 0
                  ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-1 focus-visible:z-20'
                  : 'cursor-default'
              } ${isToday && !isSelected ? 'ring-1 ring-[#18181B]' : ''} ${cellSurfaceClass}`}
              aria-label={
                primaryGame
                  ? `${dateStr} ${primaryGame.opponent.name}戦（${stadiumLabel}）`
                  : undefined
              }
            >
              {/* 1行目：日付（モノスペース・太字）＋ HOME/AWAY バッジ */}
              <div className="flex items-center justify-between gap-1 w-full">
                <span
                  className={`tabular-mono text-[11px] lg:text-xs font-bold leading-none shrink-0 ${
                    isToday
                      ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFE201] text-[#09090B]'
                      : isDayMuted
                        ? 'text-[#52525B]'
                        : isSun
                          ? 'text-red-600'
                          : isSat
                            ? 'text-blue-600'
                            : 'text-[#09090B]'
                  }`}
                >
                  {day}
                </span>

                {primaryGame && (
                  <>
                    {/* PC（960px〜 / lg〜）：HOME|球場短縮名 を省略なしで表示 */}
                    <span className="hidden lg:inline-flex">
                      <SideStadiumBadge
                        game={primaryGame}
                        compact
                        showStadium
                        stadiumLabel={stadiumLabel}
                      />
                    </span>
                    {/* タブレット（640px〜1023px）：文字切れ防止のため HOME/AWAY のみ表示し、球場は3行目で表示 */}
                    <span className="hidden sm:inline-flex lg:hidden">
                      <SideStadiumBadge
                        game={primaryGame}
                        compact
                        showStadium={false}
                      />
                    </span>
                  </>
                )}
              </div>

              {/* 2行目 & 3行目 */}
              {primaryGame && (
                <div className="w-full space-y-1 mt-1">
                  {/* モバイル極小でカレンダーに手動切替した場合 */}
                  <div className="sm:hidden space-y-0.5">
                    <span
                      className={`inline-block rounded-full px-1.5 py-[1px] text-[9px] font-semibold leading-none ${
                        primaryGame.is_home
                          ? 'bg-[#FFE201] text-[#09090B]'
                          : 'bg-white text-[#3F3F46] border border-[#D4D4D8]'
                      }`}
                    >
                      {primaryGame.is_home ? 'H' : 'A'}
                    </span>
                    <div className="text-[10px] font-bold text-[#09090B] leading-tight">
                      {opponentLabel}
                    </div>
                  </div>

                  {/* タブレット・PC表示 */}
                  <div className="hidden sm:block space-y-1">
                    {/* 2行目：vs 対戦相手 ＋ 開始時刻（省略記号なし） */}
                    <div className="flex items-baseline justify-between gap-0.5 min-w-0">
                      <span
                        className={`font-bold text-[#09090B] leading-tight whitespace-nowrap ${
                          isLongTeamName ? 'text-[10px] lg:text-[10.5px]' : 'text-[11px] lg:text-xs'
                        }`}
                      >
                        <span className="font-medium text-[#52525B] mr-0.5">vs</span>
                        {opponentLabel}
                      </span>
                      <span className="tabular-mono text-[10px] shrink-0">
                        {primaryGame.game_time ? (
                          <span className="font-medium text-[#3F3F46]">
                            {primaryGame.game_time}
                          </span>
                        ) : (
                          <span className="font-bold text-[#09090B]">未定</span>
                        )}
                      </span>
                    </div>

                    {/* 3行目：球場名またはチケット状態バッジ */}
                    <div className="flex items-center min-w-0">
                      <CellFooterStatus
                        game={primaryGame}
                        isMuted={isDayMuted}
                        stadiumLabel={stadiumLabel}
                      />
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
// 月タブナビゲーション（PC・タブレットは折り返し全表示、モバイルはフェード＋矢印付き横スクロール）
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollHints = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollHints();
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateScrollHints);
    ro.observe(el);
    return () => ro.disconnect();
  }, [availableMonths, updateScrollHints]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: 'smooth',
    });
  }, [selectedYear, selectedMonth]);

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* モバイル横スクロール時の左フェード＋矢印 */}
      {canScrollLeft && (
        <div className="sm:hidden pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-[#FAFAFA] via-[#FAFAFA]/90 to-transparent pr-5">
          <button
            type="button"
            onClick={() => scrollByAmount(-160)}
            aria-label="前の月タブへスクロール"
            className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#D4D4D8] text-[#09090B] shadow-level-1"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollHints}
        className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0"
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
              className={`shrink-0 rounded-full px-3.5 min-h-[44px] sm:min-h-[36px] text-[13px] sm:text-sm tabular-mono transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-1 ${
                isActive
                  ? 'bg-[#FFE201] text-[#09090B] font-bold border border-[#EAB308]/50'
                  : 'bg-white text-[#3F3F46] font-medium border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:border-[#71717A] hover:text-[#09090B]'
              }`}
            >
              {year !== new Date().getFullYear() ? `${year}/` : ''}
              {month}月
            </button>
          );
        })}
      </div>

      {/* モバイル横スクロール時の右フェード＋矢印 */}
      {canScrollRight && (
        <div className="sm:hidden pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center bg-gradient-to-l from-[#FAFAFA] via-[#FAFAFA]/90 to-transparent pl-5">
          <button
            type="button"
            onClick={() => scrollByAmount(160)}
            aria-label="次の月タブへスクロール"
            className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#D4D4D8] text-[#09090B] shadow-level-1"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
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
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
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
    setActiveGameId(null);
  }, []);

  const handleGameClick = useCallback((game: Game) => {
    setActiveGameId(game.id);
    setSelectedGame(game);
  }, []);

  const handleModalClose = useCallback(() => {
    setSelectedGame(null);
  }, []);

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
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-3 min-h-[38px] sm:min-h-[34px] text-xs sm:text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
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
              className={`inline-flex items-center gap-1.5 rounded-[5px] px-3 min-h-[38px] sm:min-h-[34px] text-xs sm:text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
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
              className="inline-flex items-center gap-1 rounded-md bg-white border border-[#E4E4E7] px-3 min-h-[44px] sm:min-h-[36px] text-xs sm:text-sm font-medium text-[#09090B] hover:bg-[#F4F4F5] hover:border-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150"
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
              className="inline-flex items-center gap-1 rounded-md bg-white border border-[#E4E4E7] px-3 min-h-[44px] sm:min-h-[36px] text-xs sm:text-sm font-medium text-[#09090B] hover:bg-[#F4F4F5] hover:border-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150"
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
          <div className="rounded-lg bg-white border border-[#E4E4E7] shadow-level-1 p-2.5 sm:p-3.5">
            <CalendarLegend />
            <CalendarView
              games={monthGames}
              year={selectedYear}
              month={selectedMonth}
              activeGameId={activeGameId}
              onGameClick={handleGameClick}
            />
          </div>
        )}

        {/* リスト表示（モバイル1列 / PC2列） */}
        {!loading && viewMode === 'list' && (
          monthGames.length === 0 ? (
            <div className="rounded-lg bg-white border border-[#E4E4E7] py-16 text-center text-sm text-[#52525B]">
              この月の試合はありません
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              {monthGames.map((game) => (
                <GameListRow
                  key={game.id}
                  game={game}
                  isSelected={activeGameId === game.id}
                  onClick={() => handleGameClick(game)}
                />
              ))}
            </div>
          )
        )}

        {/* ガイド記事への導線セクション（フッターと視覚的に明確に分離） */}
        {!loading && (
          <section className="mt-12 pt-8 border-t border-[#E4E4E7]">
            <div className="rounded-lg bg-white border border-[#E4E4E7] shadow-level-1 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#18181B] transition-colors duration-150">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#09090B]" />
                  <h2 className="text-lg sm:text-[20px] font-bold tracking-[-0.015em] leading-[1.35] text-[#09090B]">
                    2027年 観戦・遠征ガイド
                  </h2>
                </div>
                <p className="text-sm text-[#52525B] leading-[1.6]">
                  公式チケットの買い方や、甲子園・京セラ・セ・パ遠征球場のアクセスと宿泊エリアをまとめています。
                </p>
              </div>
              <Link
                href="/guide"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-[#0A0A0A] text-white hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2 px-4 py-2.5 min-h-[44px] sm:min-h-[40px] text-sm font-medium transition-colors duration-150"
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
