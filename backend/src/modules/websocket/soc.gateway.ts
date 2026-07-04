import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  port: parseInt(process.env.WS_PORT || '3001'),
  cors: { origin: '*', credentials: true },
  namespace: '/',
  transports: ['websocket', 'polling'],
})
export class SocGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(SocGateway.name);
  private connectedClients = new Map<string, { userId?: string; rooms: Set<string> }>();

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.connectedClients.set(client.id, { rooms: new Set() });
    this.logger.log(`Client connected: ${client.id} (Total: ${this.connectedClients.size})`);
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id} (Total: ${this.connectedClients.size})`);
  }

  // ─── Authenticate & Join Rooms ─────────────────────────
  @SubscribeMessage('authenticate')
  handleAuthenticate(@ConnectedSocket() client: Socket, @MessageBody() data: { userId: string; roles: string[] }) {
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.userId = data.userId;
      client.join(`user:${data.userId}`);
      data.roles?.forEach(role => client.join(`role:${role}`));
      client.join('global');
    }
    return { event: 'authenticated', data: { success: true } };
  }

  @SubscribeMessage('join')
  handleJoin(@ConnectedSocket() client: Socket, @MessageBody() data: { room: string }) {
    client.join(data.room);
    return { event: 'joined', data: { room: data.room } };
  }

  @SubscribeMessage('leave')
  handleLeave(@ConnectedSocket() client: Socket, @MessageBody() data: { room: string }) {
    client.leave(data.room);
    return { event: 'left', data: { room: data.room } };
  }

  // ─── Broadcast Methods (called by services) ───────────
  emitToAll(event: string, data: any) {
    this.server.to('global').emit(event, data);
  }

  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  emitToRole(role: string, event: string, data: any) {
    this.server.to(`role:${role}`).emit(event, data);
  }

  emitToRoom(room: string, event: string, data: any) {
    this.server.to(room).emit(event, data);
  }

  // ─── Pre-built Event Emitters ──────────────────────────
  emitNewAlert(alert: any) { this.emitToAll('alert:new', alert); }
  emitAlertUpdate(alert: any) { this.emitToAll('alert:update', alert); }
  emitNewIncident(incident: any) { this.emitToAll('incident:new', incident); }
  emitIncidentUpdate(incident: any) { this.emitToAll('incident:update', incident); }
  emitDashboardUpdate(data: any) { this.emitToAll('dashboard:update', data); }
  emitNewLog(log: any) { this.emitToRoom('logs', 'log:new', log); }
  emitNotification(userId: string, notification: any) { this.emitToUser(userId, 'notification:new', notification); }
  emitThreatFeed(data: any) { this.emitToAll('threat:update', data); }

  getConnectedCount(): number { return this.connectedClients.size; }
}
