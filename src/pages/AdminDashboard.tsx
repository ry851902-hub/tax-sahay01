import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { computeDashboardAnalytics } from '../services/analyticsService';
import {
  exportAfterSurveysCsv,
  exportBeforeSurveysCsv,
  exportFeedbackCsv,
} from '../services/csvExportService';
import {
  fetchAfterSurveys,
  fetchBeforeSurveys,
  fetchFeedbackEntries,
  getSubmissionErrorKind,
} from '../services/surveyService';
import type {
  AfterSurveyRecord,
  BeforeSurveyRecord,
  FeedbackRecord,
  LanguageCode,
} from '../types/models';
import { formatSubmissionDate } from '../utils/dateFormat';
import { maskPhoneNumber } from '../utils/phoneValidation';

type ActiveTab = 'before' | 'after' | 'feedback';
type LangFilter = 'all' | LanguageCode;

const PIE_COLORS = ['#14532D', '#C2410C', '#B45309'];

function ChartEmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="h-[240px] flex flex-col items-center justify-center text-center px-6 rounded-2xl bg-canvas border border-dashed border-line-strong">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="text-xs text-muted mt-1 max-w-xs leading-relaxed">{body}</p>
    </div>
  );
}

export function AdminDashboard() {
  const { user, signOut } = useAuth();
  const { language, t } = useLanguage();

  const [beforeRecords, setBeforeRecords] = useState<BeforeSurveyRecord[]>([]);
  const [afterRecords, setAfterRecords] = useState<AfterSurveyRecord[]>([]);
  const [feedbackRecords, setFeedbackRecords] = useState<FeedbackRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('before');
  const [langFilter, setLangFilter] = useState<LangFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadAllData = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setLoadError(null);

      try {
        const [before, after, feedback] = await Promise.all([
          fetchBeforeSurveys(),
          fetchAfterSurveys(),
          fetchFeedbackEntries(),
        ]);
        setBeforeRecords(before);
        setAfterRecords(after);
        setFeedbackRecords(feedback);
        setLastRefreshed(new Date());
      } catch (error) {
        const kind = getSubmissionErrorKind(error);
        if (kind === 'notConfigured') setLoadError(t.common.errorNotConfigured);
        else if (kind === 'permission') setLoadError(t.common.errorPermission);
        else if (kind === 'offline') setLoadError(t.common.errorOffline);
        else setLoadError(t.common.errorGeneric);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [t.common.errorGeneric, t.common.errorNotConfigured, t.common.errorOffline, t.common.errorPermission]
  );

  useEffect(() => {
    void loadAllData(false);
  }, [loadAllData]);

  const analytics = useMemo(
    () => computeDashboardAnalytics(beforeRecords, afterRecords, feedbackRecords),
    [beforeRecords, afterRecords, feedbackRecords]
  );

  const comparisonData = useMemo(
    () => [
      {
        metric: t.admin.charts.awarenessMetric,
        before: analytics.avgBeforeAwareness ?? 0,
        after: analytics.avgAfterAwareness ?? 0,
      },
      {
        metric: t.admin.charts.portalMetric,
        before: analytics.portalAwarenessBeforePct ?? 0,
        after: analytics.portalAwarenessAfterPct ?? 0,
      },
      {
        metric: t.admin.charts.confidenceMetric,
        before:
          analytics.avgBeforeConfidence !== null
            ? Math.round(analytics.avgBeforeConfidence * 20)
            : 0,
        after:
          analytics.avgAfterConfidence !== null
            ? Math.round(analytics.avgAfterConfidence * 20)
            : 0,
      },
    ],
    [analytics, t.admin.charts]
  );

  const challengeChartData = useMemo(
    () =>
      analytics.challengeBreakdown.map((item) => ({
        name: t.beforeSurvey.questions.primaryChallenge.options[item.key],
        count: item.count,
      })),
    [analytics.challengeBreakdown, t.beforeSurvey.questions.primaryChallenge.options]
  );

  const helpfulChartData = useMemo(
    () =>
      analytics.helpfulFeatureBreakdown.map((item) => ({
        name: t.afterSurvey.questions.mostHelpfulFeature.options[item.key],
        count: item.count,
      })),
    [analytics.helpfulFeatureBreakdown, t.afterSurvey.questions.mostHelpfulFeature.options]
  );

  const totalSubmissions =
    analytics.beforeCount + analytics.afterCount + analytics.feedbackCount;

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredBefore = useMemo(() => {
    return beforeRecords.filter((r) => {
      if (langFilter !== 'all' && r.language !== langFilter) return false;
      if (!normalizedQuery) return true;
      return (
        (r.wardOrArea ?? '').toLowerCase().includes(normalizedQuery) ||
        r.language.toLowerCase().includes(normalizedQuery) ||
        (r.answers?.primaryChallenge ?? '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [beforeRecords, langFilter, normalizedQuery]);

  const filteredAfter = useMemo(() => {
    return afterRecords.filter((r) => {
      if (langFilter !== 'all' && r.language !== langFilter) return false;
      if (!normalizedQuery) return true;
      return (
        (r.wardOrArea ?? '').toLowerCase().includes(normalizedQuery) ||
        r.language.toLowerCase().includes(normalizedQuery) ||
        (r.answers?.mostHelpfulFeature ?? '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [afterRecords, langFilter, normalizedQuery]);

  const filteredFeedback = useMemo(() => {
    return feedbackRecords.filter((r) => {
      if (langFilter !== 'all' && r.language !== langFilter) return false;
      if (!normalizedQuery) return true;
      return (
        (r.wardOrArea ?? '').toLowerCase().includes(normalizedQuery) ||
        (r.name ?? '').toLowerCase().includes(normalizedQuery) ||
        r.suggestions.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [feedbackRecords, langFilter, normalizedQuery]);

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Bar */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            {t.admin.dashboardTitle}
          </h1>
          <p className="text-sm text-body">
            {t.admin.dashboardSubtitle}
            {user?.phoneNumber
              ? ` · ${maskPhoneNumber(user.phoneNumber)}`
              : user?.email
                ? ` · ${user.email}`
                : ''}
          </p>
          {lastRefreshed && (
            <p className="text-xs font-medium text-muted tabular-nums">
              {t.admin.lastRefreshed}: {lastRefreshed.toLocaleTimeString()}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void loadAllData(true)}
            disabled={isRefreshing || isLoading}
            className="min-h-[44px] px-4 py-2 nb-btn-sm bg-white border border-line text-ink text-sm font-semibold hover:bg-canvas-warm disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{isRefreshing ? t.admin.refreshing : t.admin.refreshBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="min-h-[44px] px-4 py-2 nb-btn-sm bg-portal-soft border border-portal-border text-portal text-sm font-semibold hover:bg-portal hover:text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.admin.logoutBtn}</span>
          </button>
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="rounded-2xl bg-danger-soft border border-danger-border p-4 flex items-start gap-3 text-sm text-danger"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.admin.loadErrorTitle}</p>
            <p className="mt-0.5">{loadError}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-3 text-muted">
          <Loader2 className="w-6 h-6 animate-spin text-civic" aria-hidden="true" />
          <p className="text-sm font-medium">{t.common.loading}</p>
        </div>
      ) : (
        <>
          {/* Row 1: KPI Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="nb-card bg-portal-soft border-portal-border p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-portal">{t.admin.kpis.beforeCount}</p>
              <p className="font-display text-3xl font-semibold text-ink mt-2 tabular-nums">
                {analytics.beforeCount}
              </p>
            </div>

            <div className="nb-card bg-awareness-soft border-awareness-border p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-awareness">{t.admin.kpis.afterCount}</p>
              <p className="font-display text-3xl font-semibold text-ink mt-2 tabular-nums">
                {analytics.afterCount}
              </p>
            </div>

            <div className="nb-card bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.admin.kpis.feedbackCount}</p>
              <p className="font-display text-3xl font-semibold text-ink mt-2 tabular-nums">
                {analytics.feedbackCount}
              </p>
            </div>

            <div className="nb-card bg-signal-soft border-ochre/20 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ochre">{t.admin.kpis.awarenessGain}</p>
              <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                <p className="font-display text-3xl font-semibold text-ink tabular-nums">
                  {analytics.awarenessGainDelta !== null
                    ? `${analytics.awarenessGainDelta >= 0 ? '+' : ''}${analytics.awarenessGainDelta}%`
                    : '—'}
                </p>
              </div>
              <p className="text-xs font-medium text-muted mt-1 tabular-nums">
                {analytics.avgBeforeAwareness !== null || analytics.avgAfterAwareness !== null
                  ? `${analytics.avgBeforeAwareness ?? '—'}% → ${analytics.avgAfterAwareness ?? '—'}%`
                  : t.admin.kpis.noDataYet}
              </p>
            </div>

            <div className="nb-card bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.admin.kpis.avgRating}</p>
              <div className="mt-2 flex items-center gap-1.5">
                <p className="font-display text-3xl font-semibold text-ink tabular-nums">
                  {analytics.avgFeedbackRating !== null
                    ? analytics.avgFeedbackRating.toFixed(1)
                    : '—'}
                </p>
                <span className="text-sm font-medium text-muted">/ 5.0</span>
              </div>
              <p className="text-xs font-medium text-muted mt-1 inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-ochre" fill="currentColor" aria-hidden="true" />
                <span>{analytics.feedbackCount === 0 ? t.admin.kpis.noDataYet : `${analytics.feedbackCount}`}</span>
              </p>
            </div>
          </section>

          {/* Row 2: Live Interactive Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Before vs After Comparison */}
            <div className="nb-card p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-ink">{t.admin.charts.comparisonTitle}</h2>
                <p className="text-xs text-muted mt-0.5">{t.admin.charts.comparisonSubtitle}</p>
              </div>
              {analytics.beforeCount === 0 && analytics.afterCount === 0 ? (
                <ChartEmptyState title={t.admin.charts.emptyTitle} body={t.admin.charts.emptyBody} />
              ) : (
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D7" />
                      <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#3F3A36' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#6B645D' }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="before" name={t.admin.charts.beforeSeries} fill="#C2410C" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="after" name={t.admin.charts.afterSeries} fill="#14532D" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 2: Submissions by Language */}
            <div className="nb-card p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-ink">{t.admin.charts.languageTitle}</h2>
                <p className="text-xs text-muted mt-0.5">{t.admin.charts.languageSubtitle}</p>
              </div>
              {totalSubmissions === 0 ? (
                <ChartEmptyState title={t.admin.charts.emptyTitle} body={t.admin.charts.emptyBody} />
              ) : (
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.languageBreakdown.filter((item) => item.count > 0)}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={90}
                        paddingAngle={3}
                      >
                        {analytics.languageBreakdown
                          .filter((item) => item.count > 0)
                          .map((entry, idx) => (
                            <Cell key={entry.code} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 3: Feedback Rating Distribution */}
            <div className="nb-card p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-ink">{t.admin.charts.ratingTitle}</h2>
                <p className="text-xs text-muted mt-0.5">{t.admin.charts.ratingSubtitle}</p>
              </div>
              {analytics.feedbackCount === 0 ? (
                <ChartEmptyState title={t.admin.charts.emptyTitle} body={t.admin.charts.emptyBody} />
              ) : (
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.ratingDistribution} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D7" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#3F3A36' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B645D' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#C2410C" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 4: Challenges (Before) & Most Helpful Features (After) */}
            <div className="nb-card p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-ink">{t.admin.charts.challengesTitle}</h2>
                <p className="text-xs text-muted mt-0.5">{t.admin.charts.challengesSubtitle}</p>
                {analytics.beforeCount === 0 ? (
                  <div className="mt-3">
                    <p className="text-xs text-muted bg-canvas border border-dashed border-line-strong rounded-xl p-3">
                      {t.admin.charts.emptyBody}
                    </p>
                  </div>
                ) : (
                  <div className="h-[160px] w-full mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={challengeChartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D7" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#6B645D' }} />
                        <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 10, fill: '#3F3A36' }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#B45309" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="border-t border-line pt-5">
                <h2 className="text-base font-bold text-ink">{t.admin.charts.helpfulTitle}</h2>
                <p className="text-xs text-muted mt-0.5">{t.admin.charts.helpfulSubtitle}</p>
                {analytics.afterCount === 0 ? (
                  <div className="mt-3">
                    <p className="text-xs text-muted bg-canvas border border-dashed border-line-strong rounded-xl p-3">
                      {t.admin.charts.emptyBody}
                    </p>
                  </div>
                ) : (
                  <div className="h-[140px] w-full mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={helpfulChartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E1D7" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#6B645D' }} />
                        <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 10, fill: '#3F3A36' }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#14532D" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Row 3: Separated CSV Exports */}
          <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink">{t.admin.exports.heading}</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={beforeRecords.length === 0}
                title={beforeRecords.length === 0 ? t.admin.exports.emptyTooltip : undefined}
                onClick={() => exportBeforeSurveysCsv(beforeRecords)}
                className="min-h-[44px] px-4 py-2 nb-btn-sm bg-civic text-white text-sm font-semibold hover:bg-civic-hover disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.admin.exports.beforeCsv}</span>
              </button>

              <button
                type="button"
                disabled={afterRecords.length === 0}
                title={afterRecords.length === 0 ? t.admin.exports.emptyTooltip : undefined}
                onClick={() => exportAfterSurveysCsv(afterRecords)}
                className="min-h-[44px] px-4 py-2 nb-btn-sm bg-awareness text-white text-sm font-semibold hover:bg-civic-hover disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.admin.exports.afterCsv}</span>
              </button>

              <button
                type="button"
                disabled={feedbackRecords.length === 0}
                title={feedbackRecords.length === 0 ? t.admin.exports.emptyTooltip : undefined}
                onClick={() => exportFeedbackCsv(feedbackRecords)}
                className="min-h-[44px] px-4 py-2 nb-btn-sm bg-portal text-white text-sm font-semibold hover:bg-portal-hover disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.admin.exports.feedbackCsv}</span>
              </button>
            </div>
          </section>

          {/* Row 4: Separated Response Explorer Tabs */}
          <section className="nb-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-line bg-canvas/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Tabs */}
              <div role="tablist" className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-canvas-warm border border-line">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'before'}
                  onClick={() => setActiveTab('before')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'before'
                      ? 'bg-civic text-white shadow-[0_3px_10px_-3px_rgba(20,83,45,0.4)]'
                      : 'text-body hover:text-ink hover:bg-white/70'
                  }`}
                >
                  {t.admin.tabs.before} ({beforeRecords.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'after'}
                  onClick={() => setActiveTab('after')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'after'
                      ? 'bg-awareness text-white shadow-[0_3px_10px_-3px_rgba(22,101,52,0.4)]'
                      : 'text-body hover:text-ink hover:bg-white/70'
                  }`}
                >
                  {t.admin.tabs.after} ({afterRecords.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'feedback'}
                  onClick={() => setActiveTab('feedback')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'feedback'
                      ? 'bg-portal text-white shadow-[0_3px_10px_-3px_rgba(194,65,12,0.4)]'
                      : 'text-body hover:text-ink hover:bg-white/70'
                  }`}
                >
                  {t.admin.tabs.feedback} ({feedbackRecords.length})
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  value={langFilter}
                  onChange={(e) => setLangFilter(e.target.value as LangFilter)}
                  aria-label={t.common.languageLabel}
                  className="min-h-[42px] nb-input px-3 py-2 text-sm font-medium text-ink"
                >
                  <option value="all">{t.admin.filters.allLanguages}</option>
                  <option value="en">EN</option>
                  <option value="hi">हिंदी (HI)</option>
                  <option value="kn">ಕನ್ನಡ (KN)</option>
                </select>

                <div className="relative">
                  <Search
                    className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.admin.filters.searchPlaceholder}
                    className="w-full sm:w-64 min-h-[42px] nb-input pl-9 pr-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>
            </div>

            {/* Tab Content: Before Surveys */}
            {activeTab === 'before' && (
              <div>
                {beforeRecords.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.emptyCollection}</p>
                ) : filteredBefore.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.noMatches}</p>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-canvas-warm/60 border-b border-line text-xs text-muted">
                          <tr>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.submittedAt}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.language}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.area}</th>
                            <th className="px-4 py-3 font-semibold text-right">{t.admin.table.score}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.details}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {filteredBefore.map((r) => (
                            <tr key={r.id} className="hover:bg-canvas/70">
                              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted tabular-nums">
                                {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                              </td>
                              <td className="px-4 py-3 font-medium uppercase text-xs text-ink">
                                {r.language}
                              </td>
                              <td className="px-4 py-3 text-body">
                                {r.wardOrArea || t.admin.table.notProvided}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-civic tabular-nums">
                                {r.awarenessScore}%
                              </td>
                              <td className="px-4 py-3 text-xs text-body leading-relaxed">
                                {r.answers?.knowsHouseTax} · Portal: {r.answers?.knowsOfficialPortal} · Paid:{' '}
                                {r.answers?.paidOnlineBefore} · Conf: {r.answers?.confidenceLevel}/5 · Docs:{' '}
                                {r.answers?.knowsRequiredDocuments} · Challenge:{' '}
                                {r.answers?.primaryChallenge}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y divide-line">
                      {filteredBefore.map((r) => (
                        <div key={r.id} className="p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-ink uppercase">
                              {r.language} · {r.wardOrArea || t.admin.table.notProvided}
                            </span>
                            <span className="font-bold text-civic tabular-nums">{r.awarenessScore}%</span>
                          </div>
                          <p className="text-muted tabular-nums">
                            {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                          </p>
                          <p className="text-body leading-relaxed">
                            Tax: {r.answers?.knowsHouseTax} · Portal: {r.answers?.knowsOfficialPortal} · Conf:{' '}
                            {r.answers?.confidenceLevel}/5 · Challenge: {r.answers?.primaryChallenge}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab Content: After Surveys */}
            {activeTab === 'after' && (
              <div>
                {afterRecords.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.emptyCollection}</p>
                ) : filteredAfter.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.noMatches}</p>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-canvas-warm/60 border-b border-line text-xs text-muted">
                          <tr>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.submittedAt}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.language}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.area}</th>
                            <th className="px-4 py-3 font-semibold text-right">{t.admin.table.score}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.details}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {filteredAfter.map((r) => (
                            <tr key={r.id} className="hover:bg-canvas/70">
                              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted tabular-nums">
                                {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                              </td>
                              <td className="px-4 py-3 font-medium uppercase text-xs text-ink">
                                {r.language}
                              </td>
                              <td className="px-4 py-3 text-body">
                                {r.wardOrArea || t.admin.table.notProvided}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-awareness tabular-nums">
                                {r.awarenessScore}%
                              </td>
                              <td className="px-4 py-3 text-xs text-body leading-relaxed">
                                {r.answers?.understandsHouseTaxNow} · Portal:{' '}
                                {r.answers?.knowsOfficialPortalNow} · Will use:{' '}
                                {r.answers?.willUseOfficialPortal} · Conf:{' '}
                                {r.answers?.confidenceLevelAfter}/5 · Helpful:{' '}
                                {r.answers?.mostHelpfulFeature}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y divide-line">
                      {filteredAfter.map((r) => (
                        <div key={r.id} className="p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-ink uppercase">
                              {r.language} · {r.wardOrArea || t.admin.table.notProvided}
                            </span>
                            <span className="font-bold text-awareness tabular-nums">
                              {r.awarenessScore}%
                            </span>
                          </div>
                          <p className="text-muted tabular-nums">
                            {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                          </p>
                          <p className="text-body leading-relaxed">
                            Portal: {r.answers?.knowsOfficialPortalNow} · Conf:{' '}
                            {r.answers?.confidenceLevelAfter}/5 · Helpful:{' '}
                            {r.answers?.mostHelpfulFeature}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tab Content: Feedback */}
            {activeTab === 'feedback' && (
              <div>
                {feedbackRecords.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.emptyCollection}</p>
                ) : filteredFeedback.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted">{t.admin.table.noMatches}</p>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-canvas-warm/60 border-b border-line text-xs text-muted">
                          <tr>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.submittedAt}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.language}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.name}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.area}</th>
                            <th className="px-4 py-3 font-semibold text-right">{t.admin.table.rating}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.ease}</th>
                            <th className="px-4 py-3 font-semibold">{t.admin.table.suggestions}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {filteredFeedback.map((r) => (
                            <tr key={r.id} className="hover:bg-canvas/70">
                              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted tabular-nums">
                                {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                              </td>
                              <td className="px-4 py-3 font-medium uppercase text-xs text-ink">
                                {r.language}
                              </td>
                              <td className="px-4 py-3 text-body">
                                {r.name || t.admin.table.notProvided}
                              </td>
                              <td className="px-4 py-3 text-body">
                                {r.wardOrArea || t.admin.table.notProvided}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-ink tabular-nums">
                                {r.overallRating}/5
                              </td>
                              <td className="px-4 py-3 text-xs text-body">{r.easeOfUnderstanding}</td>
                              <td className="px-4 py-3 text-xs text-body max-w-xs break-words leading-relaxed">
                                {r.suggestions}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y divide-line">
                      {filteredFeedback.map((r) => (
                        <div key={r.id} className="p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-ink">
                              {r.name || t.admin.table.notProvided} · {r.language.toUpperCase()}
                            </span>
                            <span className="font-bold text-portal tabular-nums">
                              {r.overallRating}/5 ★
                            </span>
                          </div>
                          <p className="text-muted tabular-nums">
                            {formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, language)}
                            {r.wardOrArea ? ` · ${r.wardOrArea}` : ''}
                          </p>
                          <p className="text-body leading-relaxed">{r.suggestions}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
