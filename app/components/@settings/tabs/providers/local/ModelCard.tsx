import React from 'react';
import { Card, CardContent } from '~/components/ui/Card';
import { Progress } from '~/components/ui/Progress';
import { RotateCw, Trash2, Code, Database, Package, Loader2 } from 'lucide-react';
import { classNames } from '~/utils/classNames';
import type { OllamaModel } from './types';

// Model Card Component
interface ModelCardProps {
  model: OllamaModel;
  onUpdate: () => void;
  onDelete: () => void;
}

function ModelCard({ model, onUpdate, onDelete }: ModelCardProps) {
  return (
    <Card className="border border-coderx-elements-borderColor bg-coderx-elements-background-depth-3 shadow-sm">
      <CardContent className="!p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <h4 className="truncate text-sm font-medium font-mono text-coderx-elements-textPrimary">{model.name}</h4>
              {model.status && model.status !== 'idle' && (
                <span
                  className={classNames('px-2 py-0.5 rounded-full text-xs font-medium', {
                    'bg-yellow-500/10 text-yellow-500': model.status === 'updating',
                    'bg-green-500/10 text-green-500': model.status === 'updated',
                    'bg-red-500/10 text-red-500': model.status === 'error',
                  })}
                >
                  {model.status === 'updating' && 'Updating'}
                  {model.status === 'updated' && 'Updated'}
                  {model.status === 'error' && 'Error'}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-coderx-elements-textSecondary">
              <div className="flex items-center gap-1">
                <Code className="w-3 h-3" />
                <span>{model.digest.substring(0, 8)}</span>
              </div>
              {model.details && (
                <>
                  <div className="flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    <span>{model.details.parameter_size}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    <span>{model.details.quantization_level}</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
            <button
              onClick={onUpdate}
              disabled={model.status === 'updating'}
              className={classNames(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs',
                'bg-blue-500/10 text-blue-500',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {model.status === 'updating' ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Updating
                </>
              ) : (
                <>
                  <RotateCw className="w-3 h-3" />
                  Update
                </>
              )}
            </button>
            <button
              onClick={onDelete}
              disabled={model.status === 'updating'}
              className={classNames(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs',
                'bg-red-500/10 text-red-500',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          </div>
        </div>
        {model.progress && (
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-xs text-coderx-elements-textSecondary">
              <span>{model.progress.status}</span>
              <span>{Math.round((model.progress.current / model.progress.total) * 100)}%</span>
            </div>
            <Progress value={Math.round((model.progress.current / model.progress.total) * 100)} className="h-1" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ModelCard;
