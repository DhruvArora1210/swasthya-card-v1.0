import React, { ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw, LogIn, AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public handleReload = () => {
    if (this.props.onReset) {
      this.props.onReset();
      this.setState({ hasError: false, error: null, errorInfo: null });
    } else {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          id="error-boundary-fallback"
          className="bg-white rounded-3xl p-8 sm:p-12 shadow-md border border-slate-200 text-center max-w-2xl mx-auto my-8 space-y-6 animate-in fade-in duration-200"
        >
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto text-amber-600 shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900">
              {this.props.fallbackTitle || 'Health Vault View Temporarily Unavailable'}
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {this.props.fallbackMessage ||
                'A state synchronisation error occurred while rendering your patient records. Your encrypted data on ABDM remains completely safe.'}
            </p>
          </div>

          {this.state.error && (
            <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-200 max-w-lg mx-auto">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Diagnostics</span>
              </div>
              <p className="font-mono text-xs text-rose-700 break-words">
                {this.state.error.message || String(this.state.error)}
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              id="error-boundary-reload-btn"
              onClick={this.handleReload}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Workspace</span>
            </button>
            <button
              id="error-boundary-home-btn"
              onClick={() => {
                localStorage.removeItem('swasthya_auth_token');
                window.location.href = '/';
              }}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition border border-slate-300 flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Reset & Return to Login</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
