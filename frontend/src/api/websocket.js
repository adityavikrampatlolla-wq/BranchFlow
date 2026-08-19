import { apiClient } from './client';

export class BranchWebSocketSubscriber {
  constructor(branchId = 'BR001', onStateUpdate, onStatusChange) {
    this.branchId = branchId;
    this.onStateUpdate = onStateUpdate;
    this.onStatusChange = onStatusChange;
    this.ws = null;
    this.pollInterval = null;
    this.isConnected = false;
  }

  connect() {
    const wsUrl = `ws://localhost:8000/ws/branch/${this.branchId}`;
    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket Connected to BranchFlow backend');
        this.isConnected = true;
        if (this.onStatusChange) this.onStatusChange({ connected: true, mode: 'WebSocket' });
        this.stopPolling();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (this.onStateUpdate) this.onStateUpdate(data);
        } catch (err) {
          console.error('Failed to parse WS payload:', err);
        }
      };

      this.ws.onerror = (err) => {
        console.warn('WebSocket error, falling back to HTTP polling...', err);
        this.startFallbackPolling();
      };

      this.ws.onclose = () => {
        console.warn('WebSocket connection closed, initiating HTTP polling fallback.');
        this.isConnected = false;
        if (this.onStatusChange) this.onStatusChange({ connected: false, mode: 'Polling Fallback' });
        this.startFallbackPolling();
      };
    } catch (e) {
      console.warn('Could not establish WebSocket, fallback to polling.', e);
      this.startFallbackPolling();
    }
  }

  startFallbackPolling() {
    if (this.pollInterval) return;
    this.pollInterval = setInterval(async () => {
      try {
        const data = await apiClient.getBranchOverview(this.branchId);
        if (this.onStateUpdate) this.onStateUpdate(data);
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3000);
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  disconnect() {
    this.stopPolling();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
