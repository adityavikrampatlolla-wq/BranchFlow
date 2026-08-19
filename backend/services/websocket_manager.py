from fastapi import WebSocket
from typing import Dict, List
import json

class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, branch_id: str):
        await websocket.accept()
        if branch_id not in self.active_connections:
            self.active_connections[branch_id] = []
        self.active_connections[branch_id].append(websocket)
        print(f"WebSocket client connected to branch {branch_id}")

    def disconnect(self, websocket: WebSocket, branch_id: str):
        if branch_id in self.active_connections:
            if websocket in self.active_connections[branch_id]:
                self.active_connections[branch_id].remove(websocket)
            if not self.active_connections[branch_id]:
                del self.active_connections[branch_id]
        print(f"WebSocket client disconnected from branch {branch_id}")

    async def broadcast_live_state(self, branch_id: str, data: dict):
        if branch_id in self.active_connections:
            disconnected = []
            for connection in self.active_connections[branch_id]:
                try:
                    await connection.send_json(data)
                except Exception as e:
                    disconnected.append(connection)
            
            for conn in disconnected:
                self.disconnect(conn, branch_id)

ws_manager = WebSocketManager()
