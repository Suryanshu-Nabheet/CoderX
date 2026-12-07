import React from 'react';
import { Button } from '~/components/ui/Button';
import { Card, CardContent } from '~/components/ui/Card';
import { Cable, Server, ArrowLeft } from 'lucide-react';
import { useLocalModelHealth } from '~/lib/hooks/useLocalModelHealth';
import HealthStatusBadge from './HealthStatusBadge';
import { PROVIDER_ICONS } from './types';

// Status Dashboard Component
function StatusDashboard({ onBack }: { onBack: () => void }) {
  const { healthStatuses } = useLocalModelHealth();

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="mb-6 flex items-start gap-3 sm:items-center sm:gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="bg-transparent text-coderx-elements-textSecondary transition-all duration-200 p-2"
          aria-label="Back to Dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-coderx-elements-textPrimary sm:text-xl">Provider Status</h2>
          <p className="text-sm text-coderx-elements-textSecondary">Monitor the health of your local AI providers</p>
        </div>
      </div>

      {healthStatuses.length === 0 ? (
        <Card className="bg-coderx-elements-background-depth-2">
          <CardContent className="!p-6 text-center sm:!p-8">
            <Cable className="w-16 h-16 mx-auto text-coderx-elements-textTertiary mb-4" />
            <h3 className="text-lg font-medium text-coderx-elements-textPrimary mb-2">No Endpoints Configured</h3>
            <p className="text-sm text-coderx-elements-textSecondary">
              Configure and enable local providers to see their endpoint status here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {healthStatuses.map((status) => (
            <Card key={`${status.provider}-${status.baseUrl}`} className="bg-coderx-elements-background-depth-2">
              <CardContent className="!p-4 sm:!p-6">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-coderx-elements-background-depth-3">
                      {React.createElement(PROVIDER_ICONS[status.provider as keyof typeof PROVIDER_ICONS] || Server, {
                        className: 'w-5 h-5 text-coderx-elements-textPrimary',
                      })}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-coderx-elements-textPrimary">{status.provider}</h3>
                      <p className="break-all text-xs text-coderx-elements-textSecondary font-mono">{status.baseUrl}</p>
                    </div>
                  </div>
                  <HealthStatusBadge
                    status={status.status}
                    responseTime={status.responseTime}
                    className="shrink-0 self-end sm:self-auto"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3 sm:gap-4">
                  <div className="flex items-center justify-between gap-3 border-b border-coderx-elements-borderColor pb-2 sm:flex-col sm:justify-center sm:border-0 sm:pb-0 sm:text-center">
                    <div className="text-coderx-elements-textSecondary">Models</div>
                    <div className="text-base font-semibold text-coderx-elements-textPrimary sm:text-lg">
                      {status.availableModels?.length || 0}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-coderx-elements-borderColor pb-2 sm:flex-col sm:justify-center sm:border-0 sm:pb-0 sm:text-center">
                    <div className="text-coderx-elements-textSecondary">Version</div>
                    <div className="text-base font-semibold text-coderx-elements-textPrimary sm:text-lg">
                      {status.version || 'Unknown'}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:justify-center sm:text-center">
                    <div className="text-coderx-elements-textSecondary">Last Check</div>
                    <div className="text-base font-semibold text-coderx-elements-textPrimary sm:text-lg">
                      {status.lastChecked ? new Date(status.lastChecked).toLocaleTimeString() : 'Never'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default StatusDashboard;
