import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E1D8] p-8 text-center">
            <p className="text-xs tracking-[0.18em] text-[#8A6D3B] mb-3">
              Kiattisak
            </p>
            <h1 className="font-serif text-2xl text-[#18181B] mb-3">
              ขออภัย เกิดข้อผิดพลาดในการแสดงผล
            </h1>
            <p className="text-sm text-[#52525B] mb-6 leading-relaxed">
              ระบบพบข้อผิดพลาดชั่วคราว กรุณารีเฟรชหน้าเว็บเพื่อดำเนินการต่อ
            </p>
            <button
              onClick={this.handleReload}
              className="px-6 py-2.5 text-sm font-medium bg-[#18181B] text-white hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              โหลดหน้าใหม่
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
