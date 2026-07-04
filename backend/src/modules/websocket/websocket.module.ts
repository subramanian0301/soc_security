import { Module } from '@nestjs/common';
import { SocGateway } from './soc.gateway';
@Module({ providers: [SocGateway], exports: [SocGateway] })
export class WebsocketModule {}
