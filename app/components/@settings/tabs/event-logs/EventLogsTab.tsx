import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Switch } from '~/components/ui/Switch';
import { logStore, type LogEntry } from '~/lib/stores/logs';
import { useStore } from '@nanostores/react';
import { classNames } from '~/utils/classNames';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Dialog, DialogRoot, DialogTitle } from '~/components/ui/Dialog';
import { jsPDF } from 'jspdf';
import { toast } from 'react-toastify';
import {
  AlertCircle,
  AlertTriangle,
  Bug,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Cloud,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Filter,
  Info,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type LogLevelFilter = 'all' | 'provider' | 'api' | 'error' | 'warning' | 'info' | 'debug';

interface SelectOption {
  value: LogLevelFilter;
  label: string;
  icon?: LucideIcon;
  color?: string;
}

const logLevelOptions: SelectOption[] = [
  {
    value: 'all',
    label: 'All Types',
    icon: Filter,
    color: '#9333ea',
  },
  {
    value: 'provider',
    label: 'LLM',
    icon: Bot,
    color: '#10b981',
  },
  {
    value: 'api',
    label: 'API',
    icon: Cloud,
    color: '#3b82f6',
  },
  {
    value: 'error',
    label: 'Errors',
    icon: AlertCircle,
    color: '#ef4444',
  },
  {
    value: 'warning',
    label: 'Warnings',
    icon: AlertTriangle,
    color: '#f59e0b',
  },
  {
    value: 'info',
    label: 'Info',
    icon: Info,
    color: '#3b82f6',
  },
  {
    value: 'debug',
    label: 'Debug',
    icon: Bug,
    color: '#6b7280',
  },
];

interface LogEntryItemProps {
  log: LogEntry;
  isExpanded: boolean;
  use24Hour: boolean;
  showTimestamp: boolean;
}

const LogEntryItem = ({ log, isExpanded: forceExpanded, use24Hour, showTimestamp }: LogEntryItemProps) => {
  const [localExpanded, setLocalExpanded] = useState(forceExpanded);

  useEffect(() => {
    setLocalExpanded(forceExpanded);
  }, [forceExpanded]);

  const timestamp = useMemo(() => {
    const date = new Date(log.timestamp);
    return date.toLocaleTimeString('en-US', { hour12: !use24Hour });
  }, [log.timestamp, use24Hour]);

  const style = useMemo(() => {
    if (log.category === 'provider') {
      return {
        icon: Bot,
        color: 'text-emerald-500 dark:text-emerald-400',
        badge: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
      };
    }

    if (log.category === 'api') {
      return {
        icon: Cloud,
        color: 'text-blue-500 dark:text-blue-400',
        badge: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
      };
    }

    switch (log.level) {
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-500 dark:text-red-400',
          badge: 'text-red-500 bg-red-50 dark:bg-red-500/10',
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-500 dark:text-yellow-400',
          badge: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10',
        };
      case 'debug':
        return {
          icon: Bug,
          color: 'text-gray-500 dark:text-gray-400',
          badge: 'text-gray-500 bg-gray-50 dark:bg-gray-500/10',
        };
      default:
        return {
          icon: Info,
          color: 'text-blue-500 dark:text-blue-400',
          badge: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
        };
    }
  }, [log.level, log.category]);

  const renderDetails = (details: any) => {
    if (log.category === 'provider') {
      return (
        <div className="mt-3 flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-2 text-xs text-coderx-elements-textSecondary">
            <span className="font-semibold text-coderx-elements-textPrimary">Model:</span> {details.model}
            <span className="text-coderx-elements-borderColor mx-1">|</span>
            <span className="font-semibold text-coderx-elements-textPrimary">Tokens:</span> {details.totalTokens}
            <span className="text-coderx-elements-borderColor mx-1">|</span>
            <span className="font-semibold text-coderx-elements-textPrimary">Duration:</span> {details.duration}ms
          </div>
          {details.prompt && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-medium text-coderx-elements-textSecondary uppercase tracking-wider">
                Prompt
              </div>
              <pre className="max-w-full break-words rounded-md border border-coderx-elements-borderColor bg-coderx-elements-code-background p-3 text-xs text-coderx-elements-code-text whitespace-pre-wrap [overflow-wrap:anywhere]">
                {details.prompt}
              </pre>
            </div>
          )}
          {details.response && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-medium text-coderx-elements-textSecondary uppercase tracking-wider">
                Response
              </div>
              <pre className="max-w-full break-words rounded-md border border-coderx-elements-borderColor bg-coderx-elements-code-background p-3 text-xs text-coderx-elements-code-text whitespace-pre-wrap [overflow-wrap:anywhere]">
                {details.response}
              </pre>
            </div>
          )}
        </div>
      );
    }

    if (log.category === 'api') {
      return (
        <div className="mt-3 flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-2 text-xs text-coderx-elements-textSecondary">
            <span className={classNames('font-bold', details.method === 'GET' ? 'text-green-500' : 'text-blue-500')}>
              {details.method}
            </span>
            <span className="text-coderx-elements-borderColor mx-1">|</span>
            <span className="font-semibold text-coderx-elements-textPrimary">Status:</span> {details.statusCode}
            <span className="text-coderx-elements-borderColor mx-1">|</span>
            <span className="font-semibold text-coderx-elements-textPrimary">Duration:</span> {details.duration}ms
          </div>
          <div className="max-w-full break-all rounded-md border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-2 font-mono text-xs text-coderx-elements-textSecondary">
            {details.url}
          </div>
          {details.request && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-medium text-coderx-elements-textSecondary uppercase tracking-wider">
                Request
              </div>
              <pre className="max-w-full break-words rounded-md border border-coderx-elements-borderColor bg-coderx-elements-code-background p-3 text-xs text-coderx-elements-code-text whitespace-pre-wrap [overflow-wrap:anywhere]">
                {JSON.stringify(details.request, null, 2)}
              </pre>
            </div>
          )}
          {details.response && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-medium text-coderx-elements-textSecondary uppercase tracking-wider">
                Response
              </div>
              <pre className="max-w-full break-words rounded-md border border-coderx-elements-borderColor bg-coderx-elements-code-background p-3 text-xs text-coderx-elements-code-text whitespace-pre-wrap [overflow-wrap:anywhere]">
                {JSON.stringify(details.response, null, 2)}
              </pre>
            </div>
          )}
          {details.error && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-medium text-red-500 uppercase tracking-wider">Error</div>
              <pre className="max-w-full break-words rounded-md border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500 whitespace-pre-wrap [overflow-wrap:anywhere]">
                {JSON.stringify(details.error, null, 2)}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return (
      <pre className="mt-3 max-w-full break-words rounded-md border border-coderx-elements-borderColor bg-coderx-elements-code-background p-3 text-xs text-coderx-elements-code-text whitespace-pre-wrap [overflow-wrap:anywhere]">
        {JSON.stringify(details, null, 2)}
      </pre>
    );
  };

  return (
    <article
      className={classNames(
        'min-w-0 rounded-xl border border-coderx-elements-borderColor p-3 transition-colors sm:p-4',
        'bg-coderx-elements-background-depth-2 hover:border-coderx-elements-borderColorActive',
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
        <style.icon
          className={classNames('mt-0.5 h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]', style.color)}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <p className="min-w-0 flex-1 break-words text-sm font-medium leading-5 text-coderx-elements-textPrimary [overflow-wrap:anywhere]">
              {log.message}
            </p>
            {showTimestamp && (
              <time className="shrink-0 whitespace-nowrap pt-0.5 text-xs tabular-nums text-coderx-elements-textTertiary">
                {timestamp}
              </time>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <span
              className={classNames(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                style.badge,
              )}
            >
              {log.level}
            </span>
            {log.category && (
              <span className="rounded-full bg-coderx-elements-background-depth-3 px-2 py-0.5 text-[11px] text-coderx-elements-textSecondary">
                {log.category}
              </span>
            )}
            {log.details && (
              <button
                type="button"
                onClick={() => setLocalExpanded(!localExpanded)}
                aria-expanded={localExpanded}
                className="inline-flex min-h-7 items-center gap-1.5 rounded-md border border-coderx-elements-borderColor bg-coderx-elements-background-depth-3 px-2 text-[11px] font-medium text-coderx-elements-textSecondary transition-colors hover:border-coderx-elements-borderColorActive hover:text-coderx-elements-textPrimary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
              >
                <ChevronRight
                  className={classNames('h-3.5 w-3.5 transition-transform', localExpanded ? 'rotate-90' : '')}
                  aria-hidden="true"
                />
                {localExpanded ? 'Hide details' : 'Show details'}
              </button>
            )}
          </div>

          {localExpanded && log.details && <div className="mt-3">{renderDetails(log.details)}</div>}
        </div>
      </div>
    </article>
  );
};

interface ExportFormat {
  id: string;
  label: string;
  icon: LucideIcon;
  handler: () => void;
}

const ExportButton = ({ exportFormats }: { exportFormats: ExportFormat[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = useCallback((open: boolean) => {
    setIsOpen(open);
  }, []);

  const handleFormatClick = useCallback((handler: () => void) => {
    handler();
    setIsOpen(false);
  }, []);

  return (
    <DialogRoot open={isOpen} onOpenChange={handleOpenChange}>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={classNames(
          'flex min-h-10 items-center gap-2 rounded-lg border border-coderx-elements-borderColor px-3 py-2 text-sm font-medium text-coderx-elements-textPrimary transition-colors hover:bg-coderx-elements-background-depth-3',
          'bg-coderx-elements-background-depth-2',
        )}
      >
        <Download className="h-4 w-4 text-coderx-elements-textSecondary" aria-hidden="true" />
        Export
      </button>

      <Dialog showCloseButton>
        <div className="p-4 sm:p-6">
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" aria-hidden="true" />
            Export Event Logs
          </DialogTitle>

          <div className="mt-4 flex flex-col gap-2">
            {exportFormats.map((format) => (
              <button
                type="button"
                key={format.id}
                onClick={() => handleFormatClick(format.handler)}
                className={classNames(
                  'flex w-full items-center gap-3 rounded-lg border border-coderx-elements-borderColor',
                  'bg-coderx-elements-background-depth-2 px-4 py-3 text-left text-sm text-coderx-elements-textPrimary transition-colors hover:bg-coderx-elements-background-depth-3',
                )}
              >
                <format.icon className="h-5 w-5 shrink-0 text-coderx-elements-textSecondary" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-medium">{format.label}</div>
                  <div className="mt-0.5 text-xs text-coderx-elements-textSecondary">
                    {format.id === 'json' && 'Export as a structured JSON file'}
                    {format.id === 'csv' && 'Export as a CSV spreadsheet'}
                    {format.id === 'pdf' && 'Export as a formatted PDF document'}
                    {format.id === 'txt' && 'Export as a formatted text file'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Dialog>
    </DialogRoot>
  );
};

export function EventLogsTab() {
  const logs = useStore(logStore.logs);
  const [selectedLevel, setSelectedLevel] = useState<LogLevelFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [use24Hour, setUse24Hour] = useState(false);
  const [autoExpand, setAutoExpand] = useState(false);
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return Object.values(logs).filter((log) => {
      const matchesType = selectedLevel === 'all' || log.category === selectedLevel || log.level === selectedLevel;

      if (!matchesType || !query) {
        return matchesType;
      }

      let detailsText = '';

      try {
        detailsText = log.details ? JSON.stringify(log.details) : '';
      } catch {
        detailsText = '';
      }

      const searchableText = `${log.message} ${log.category ?? ''} ${log.level} ${detailsText}`.toLowerCase();

      return searchableText.includes(query);
    });
  }, [logs, selectedLevel, searchQuery]);

  const handleLevelFilterChange = useCallback(
    (newLevel: LogLevelFilter) => {
      if (newLevel === selectedLevel) {
        return;
      }

      setSelectedLevel(newLevel);
    },
    [selectedLevel],
  );

  // Enhanced refresh handler
  const handleRefresh = useCallback(async () => {
    const startTime = performance.now();
    setIsRefreshing(true);

    try {
      await logStore.refreshLogs();

      const duration = performance.now() - startTime;

      logStore.logSuccess('Logs refreshed successfully', {
        type: 'refresh',
        message: `Successfully refreshed ${Object.keys(logs).length} logs`,
        component: 'EventLogsTab',
        duration,
        logsCount: Object.keys(logs).length,
      });
    } catch (error) {
      logStore.logError('Failed to refresh logs', error, {
        type: 'refresh_error',
        message: 'Failed to refresh logs',
        component: 'EventLogsTab',
      });
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }, [logs]);

  const handlePreferenceChange = useCallback((type: string, value: boolean) => {
    switch (type) {
      case 'timestamps':
        setShowTimestamps(value);
        break;
      case '24hour':
        setUse24Hour(value);
        break;
      case 'autoExpand':
        setAutoExpand(value);
        break;
    }
  }, []);

  const selectedLevelOption = logLevelOptions.find((opt) => opt.value === selectedLevel);

  // Export functions
  const exportAsJSON = () => {
    try {
      const exportData = {
        timestamp: new Date().toISOString(),
        logs: filteredLogs,
        filters: {
          level: selectedLevel,
          searchQuery,
        },
        preferences: {
          use24Hour,
          showTimestamps,
          autoExpand,
        },
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coderx-event-logs-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Event logs exported successfully as JSON');
    } catch (error) {
      console.error('Failed to export JSON:', error);
      toast.error('Failed to export event logs as JSON');
    }
  };

  const exportAsCSV = () => {
    try {
      // Convert logs to CSV format
      const headers = ['Timestamp', 'Level', 'Category', 'Message', 'Details'];
      const csvData = [
        headers,
        ...filteredLogs.map((log) => [
          new Date(log.timestamp).toISOString(),
          log.level,
          log.category || '',
          log.message,
          log.details ? JSON.stringify(log.details) : '',
        ]),
      ];

      const csvContent = csvData
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coderx-event-logs-${new Date().toISOString()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Event logs exported successfully as CSV');
    } catch (error) {
      console.error('Failed to export CSV:', error);
      toast.error('Failed to export event logs as CSV');
    }
  };

  const exportAsPDF = () => {
    try {
      // Create new PDF document
      const doc = new jsPDF();
      const lineHeight = 7;
      let yPos = 20;
      const margin = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const maxLineWidth = pageWidth - 2 * margin;

      // Helper function to add section header
      const addSectionHeader = (title: string) => {
        // Check if we need a new page
        if (yPos > doc.internal.pageSize.getHeight() - 30) {
          doc.addPage();
          yPos = margin;
        }

        doc.setFillColor('#F3F4F6');
        doc.rect(margin - 2, yPos - 5, pageWidth - 2 * (margin - 2), lineHeight + 6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#111827');
        doc.setFontSize(12);
        doc.text(title.toUpperCase(), margin, yPos);
        yPos += lineHeight * 2;
      };

      // Add title and header
      doc.setFillColor('#6366F1');
      doc.rect(0, 0, pageWidth, 50, 'F');
      doc.setTextColor('#FFFFFF');
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('Event Logs Report', margin, 35);

      // Add subtitle with CoderX
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('CoderX - AI Development Platform', margin, 45);
      yPos = 70;

      // Add report summary section
      addSectionHeader('Report Summary');

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor('#374151');

      const summaryItems = [
        { label: 'Generated', value: new Date().toLocaleString() },
        { label: 'Total Logs', value: filteredLogs.length.toString() },
        { label: 'Filter Applied', value: selectedLevel === 'all' ? 'All Types' : selectedLevel },
        { label: 'Search Query', value: searchQuery || 'None' },
        { label: 'Time Format', value: use24Hour ? '24-hour' : '12-hour' },
      ];

      summaryItems.forEach((item) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${item.label}:`, margin, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(item.value, margin + 60, yPos);
        yPos += lineHeight;
      });

      yPos += lineHeight * 2;

      // Add statistics section
      addSectionHeader('Log Statistics');

      // Calculate statistics
      const stats = {
        error: filteredLogs.filter((log) => log.level === 'error').length,
        warning: filteredLogs.filter((log) => log.level === 'warning').length,
        info: filteredLogs.filter((log) => log.level === 'info').length,
        debug: filteredLogs.filter((log) => log.level === 'debug').length,
        provider: filteredLogs.filter((log) => log.category === 'provider').length,
        api: filteredLogs.filter((log) => log.category === 'api').length,
      };

      // Create two columns for statistics
      const leftStats = [
        { label: 'Error Logs', value: stats.error, color: '#DC2626' },
        { label: 'Warning Logs', value: stats.warning, color: '#F59E0B' },
        { label: 'Info Logs', value: stats.info, color: '#3B82F6' },
      ];

      const rightStats = [
        { label: 'Debug Logs', value: stats.debug, color: '#6B7280' },
        { label: 'LLM Logs', value: stats.provider, color: '#10B981' },
        { label: 'API Logs', value: stats.api, color: '#3B82F6' },
      ];

      const colWidth = (pageWidth - 2 * margin) / 2;

      // Draw statistics in two columns
      leftStats.forEach((stat, index) => {
        doc.setTextColor(stat.color);
        doc.setFont('helvetica', 'bold');
        doc.text(stat.value.toString(), margin, yPos);
        doc.setTextColor('#374151');
        doc.setFont('helvetica', 'normal');
        doc.text(stat.label, margin + 20, yPos);

        if (rightStats[index]) {
          doc.setTextColor(rightStats[index].color);
          doc.setFont('helvetica', 'bold');
          doc.text(rightStats[index].value.toString(), margin + colWidth, yPos);
          doc.setTextColor('#374151');
          doc.setFont('helvetica', 'normal');
          doc.text(rightStats[index].label, margin + colWidth + 20, yPos);
        }

        yPos += lineHeight;
      });

      yPos += lineHeight * 2;

      // Add logs section
      addSectionHeader('Event Logs');

      // Helper function to add a log entry with improved formatting
      const addLogEntry = (log: LogEntry) => {
        const entryHeight = 20 + (log.details ? 40 : 0); // Estimate entry height

        // Check if we need a new page
        if (yPos + entryHeight > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          yPos = margin;
        }

        // Add timestamp and level
        const timestamp = new Date(log.timestamp).toLocaleString(undefined, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: !use24Hour,
        });

        // Draw log level badge background
        const levelColors: Record<string, string> = {
          error: '#FEE2E2',
          warning: '#FEF3C7',
          info: '#DBEAFE',
          debug: '#F3F4F6',
        };

        const textColors: Record<string, string> = {
          error: '#DC2626',
          warning: '#F59E0B',
          info: '#3B82F6',
          debug: '#6B7280',
        };

        const levelWidth = doc.getTextWidth(log.level.toUpperCase()) + 10;
        doc.setFillColor(levelColors[log.level] || '#F3F4F6');
        doc.roundedRect(margin, yPos - 4, levelWidth, lineHeight + 4, 1, 1, 'F');

        // Add log level text
        doc.setTextColor(textColors[log.level] || '#6B7280');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(log.level.toUpperCase(), margin + 5, yPos);

        // Add timestamp
        doc.setTextColor('#6B7280');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(timestamp, margin + levelWidth + 10, yPos);

        // Add category if present
        if (log.category) {
          const categoryX = margin + levelWidth + doc.getTextWidth(timestamp) + 20;
          doc.setFillColor('#F3F4F6');

          const categoryWidth = doc.getTextWidth(log.category) + 10;
          doc.roundedRect(categoryX, yPos - 4, categoryWidth, lineHeight + 4, 2, 2, 'F');
          doc.setTextColor('#6B7280');
          doc.text(log.category, categoryX + 5, yPos);
        }

        yPos += lineHeight * 1.5;

        // Add message
        doc.setTextColor('#111827');
        doc.setFontSize(10);

        const messageLines = doc.splitTextToSize(log.message, maxLineWidth - 10);
        doc.text(messageLines, margin + 5, yPos);
        yPos += messageLines.length * lineHeight;

        // Add details if present
        if (log.details) {
          doc.setTextColor('#6B7280');
          doc.setFontSize(8);

          const detailsStr = JSON.stringify(log.details, null, 2);
          const detailsLines = doc.splitTextToSize(detailsStr, maxLineWidth - 15);

          // Add details background
          doc.setFillColor('#F9FAFB');
          doc.roundedRect(margin + 5, yPos - 2, maxLineWidth - 10, detailsLines.length * lineHeight + 8, 1, 1, 'F');

          doc.text(detailsLines, margin + 10, yPos + 4);
          yPos += detailsLines.length * lineHeight + 10;
        }

        // Add separator line
        doc.setDrawColor('#E5E7EB');
        doc.setLineWidth(0.1);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += lineHeight * 1.5;
      };

      // Add all logs
      filteredLogs.forEach((log) => {
        addLogEntry(log);
      });

      // Add footer to all pages
      const totalPages = doc.internal.pages.length - 1;

      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor('#9CA3AF');

        // Add page numbers
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, {
          align: 'center',
        });

        // Add footer text
        doc.text('Generated by CoderX', margin, doc.internal.pageSize.getHeight() - 10);

        const dateStr = new Date().toLocaleDateString();
        doc.text(dateStr, pageWidth - margin, doc.internal.pageSize.getHeight() - 10, { align: 'right' });
      }

      // Save the PDF
      doc.save(`coderx-event-logs-${new Date().toISOString()}.pdf`);
      toast.success('Event logs exported successfully as PDF');
    } catch (error) {
      console.error('Failed to export PDF:', error);
      toast.error('Failed to export event logs as PDF');
    }
  };

  const exportAsText = () => {
    try {
      const textContent = filteredLogs
        .map((log) => {
          const timestamp = new Date(log.timestamp).toLocaleString();
          let content = `[${timestamp}] ${log.level.toUpperCase()}: ${log.message}\n`;

          if (log.category) {
            content += `Category: ${log.category}\n`;
          }

          if (log.details) {
            content += `Details:\n${JSON.stringify(log.details, null, 2)}\n`;
          }

          return content + '-'.repeat(80) + '\n';
        })
        .join('\n');

      const blob = new Blob([textContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coderx-event-logs-${new Date().toISOString()}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Event logs exported successfully as text file');
    } catch (error) {
      console.error('Failed to export text file:', error);
      toast.error('Failed to export event logs as text file');
    }
  };

  const exportFormats: ExportFormat[] = [
    {
      id: 'json',
      label: 'Export as JSON',
      icon: FileJson,
      handler: exportAsJSON,
    },
    {
      id: 'csv',
      label: 'Export as CSV',
      icon: FileSpreadsheet,
      handler: exportAsCSV,
    },
    {
      id: 'pdf',
      label: 'Export as PDF',
      icon: FileText,
      handler: exportAsPDF,
    },
    {
      id: 'txt',
      label: 'Export as Text',
      icon: FileText,
      handler: exportAsText,
    },
  ];

  return (
    <div className="flex h-full min-w-0 flex-col gap-4 sm:gap-5">
      <section className="rounded-xl border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`Filter event logs by type. Current filter: ${selectedLevelOption?.label || 'All Types'}`}
                className={classNames(
                  'flex min-h-10 min-w-[8.75rem] items-center justify-between gap-2 rounded-lg border border-coderx-elements-borderColor px-3 py-2 text-sm font-medium text-coderx-elements-textPrimary transition-colors',
                  'bg-coderx-elements-background-depth-3 hover:border-coderx-elements-borderColorActive',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50',
                  'data-[state=open]:border-blue-500/50 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/20',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0" style={{ color: selectedLevelOption?.color }}>
                    {selectedLevelOption?.icon ? (
                      <selectedLevelOption.icon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Filter className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="truncate">{selectedLevelOption?.label || 'All Types'}</span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-coderx-elements-textSecondary" />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="z-[10001] max-h-[70vh] min-w-[11rem] overflow-y-auto rounded-xl border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-1.5 shadow-2xl outline-none"
                sideOffset={8}
                align="start"
                side="bottom"
                collisionPadding={12}
              >
                <DropdownMenu.RadioGroup
                  value={selectedLevel}
                  onValueChange={(value) => handleLevelFilterChange(value as LogLevelFilter)}
                >
                  {logLevelOptions.map((option) => (
                    <DropdownMenu.RadioItem
                      key={option.value}
                      value={option.value}
                      className="relative flex min-h-10 cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-2 pr-9 text-sm text-coderx-elements-textSecondary outline-none transition-colors data-[highlighted]:bg-coderx-elements-background-depth-3 data-[highlighted]:text-coderx-elements-textPrimary"
                    >
                      {option.icon && (
                        <option.icon className="h-4 w-4 shrink-0" style={{ color: option.color }} aria-hidden="true" />
                      )}
                      <span className="min-w-0 flex-1">{option.label}</span>
                      <DropdownMenu.ItemIndicator className="absolute right-3 text-coderx-elements-item-contentAccent">
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </DropdownMenu.ItemIndicator>
                    </DropdownMenu.RadioItem>
                  ))}
                </DropdownMenu.RadioGroup>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={classNames(
                'flex min-h-10 items-center gap-2 rounded-lg border border-coderx-elements-borderColor px-3 py-2 text-sm font-medium text-coderx-elements-textPrimary transition-colors hover:bg-coderx-elements-background-depth-3 disabled:cursor-wait disabled:opacity-70',
                'bg-coderx-elements-background-depth-2',
              )}
            >
              <RefreshCw
                className={classNames('h-4 w-4 text-coderx-elements-textSecondary', { 'animate-spin': isRefreshing })}
              />
              Refresh
            </button>

            <ExportButton exportFormats={exportFormats} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-coderx-elements-borderColor pt-3">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Switch
              aria-label="Show timestamps"
              checked={showTimestamps}
              onCheckedChange={(value) => handlePreferenceChange('timestamps', value)}
              className="shrink-0 data-[state=checked]:bg-blue-500"
            />
            <span className="text-xs text-coderx-elements-textSecondary sm:text-sm">Show timestamps</span>
          </div>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <Switch
              aria-label="Use 24-hour time"
              checked={use24Hour}
              onCheckedChange={(value) => handlePreferenceChange('24hour', value)}
              className="shrink-0 data-[state=checked]:bg-blue-500"
            />
            <span className="text-xs text-coderx-elements-textSecondary sm:text-sm">24-hour time</span>
          </div>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <Switch
              aria-label="Auto-expand log details"
              checked={autoExpand}
              onCheckedChange={(value) => handlePreferenceChange('autoExpand', value)}
              className="shrink-0 data-[state=checked]:bg-blue-500"
            />
            <span className="text-xs text-coderx-elements-textSecondary sm:text-sm">Auto-expand</span>
          </div>
        </div>
      </section>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="relative">
          <input
            type="text"
            aria-label="Search event logs"
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={classNames(
              'min-h-11 w-full rounded-xl border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 px-4 py-2 pl-10',
              'text-coderx-elements-textPrimary placeholder-coderx-elements-textTertiary',
              'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            )}
          />
          <div aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2">
            <Search className="h-4 w-4 text-coderx-elements-textSecondary" />
          </div>
        </div>

        <div className="flex min-h-7 items-center justify-between gap-3 px-1">
          <p className="text-sm text-coderx-elements-textSecondary">
            Showing <span className="font-semibold text-coderx-elements-textPrimary">{filteredLogs.length}</span>{' '}
            {filteredLogs.length === 1 ? 'event' : 'events'}
          </p>
          {(searchQuery || selectedLevel !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');

                if (selectedLevel !== 'all') {
                  handleLevelFilterChange('all');
                }
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-coderx-elements-item-contentAccent transition-colors hover:bg-coderx-elements-background-depth-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredLogs.length === 0 ? (
          <div
            className={classNames(
              'flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-coderx-elements-borderColor',
              'bg-coderx-elements-background-depth-2 p-6 text-center sm:p-8',
            )}
          >
            <ClipboardList className="h-8 w-8 text-coderx-elements-textTertiary" />
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-medium text-coderx-elements-textPrimary">No Logs Found</h3>
              <p className="text-sm text-coderx-elements-textSecondary">Try adjusting your search or filters</p>
            </div>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-2">
            {filteredLogs.map((log) => (
              <LogEntryItem
                key={log.id}
                log={log}
                isExpanded={autoExpand}
                use24Hour={use24Hour}
                showTimestamp={showTimestamps}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
