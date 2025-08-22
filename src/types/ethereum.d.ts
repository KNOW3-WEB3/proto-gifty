
interface Window {
  ethereum?: {
    isMetaMask?: boolean;
    request: (request: { method: string; params?: Array<any> }) => Promise<any>;
    on: (eventName: string, callback: (...args: any[]) => void) => void;
    removeListener: (eventName: string, callback: (...args: any[]) => void) => void;
    enable?: () => Promise<string[]>;
    sendAsync?: (request: any) => Promise<any>;
    send?: (request: any, callback: (error: any, response: any) => void) => void;
  };
}
