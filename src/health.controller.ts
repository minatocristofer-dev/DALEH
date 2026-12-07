import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  status() {
    return { status: 'ok', service: 'daleh-api' };
  }

  // Alvo do keep-alive automático (.github/workflows/keep-alive.yml): além
  // de manter o Render acordado (qualquer requisição HTTP já resolveria
  // isso), faz uma query real no Postgres pra contar como atividade de
  // verdade pro Supabase — sem isso, o projeto free do Supabase pausa
  // sozinho depois de vários dias sem nenhum acesso ao banco (ver seção 3
  // do CLAUDE.md). Mantido separado do "/" pra não arriscar o healthcheck
  // básico do Render falhar por causa do banco.
  @Get('health/db')
  async statusDb() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok', db: 'ok' };
  }
}
