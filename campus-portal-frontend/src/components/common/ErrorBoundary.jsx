import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected UI error' };
  }

  handleReset = () => {
    localStorage.removeItem('campus_portal_token');
    localStorage.removeItem('campus_portal_user');
    localStorage.removeItem('campus_portal_oauth');
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F4] dark:bg-[#14120B] flex items-center justify-center p-4">
          <div className="syncra-card max-w-md w-full p-6 space-y-3 text-center">
            <h2 className="text-[17px] font-semibold text-slate-900">Something went wrong</h2>
            <p className="text-[13px] text-slate-500">{this.state.message}</p>
            <button type="button" onClick={this.handleReset} className="syncra-btn-primary w-full">
              Reset Session &amp; Return to Login
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
