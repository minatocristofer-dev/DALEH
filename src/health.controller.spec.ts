import { HealthController } from './health.controller';
import { PrismaService } from './prisma/prisma.service';

describe('HealthController', () => {
  let prisma: { $queryRaw: jest.Mock };
  let controller: HealthController;

  beforeEach(() => {
    prisma = { $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    controller = new HealthController(prisma as unknown as PrismaService);
  });

  it('"/" responde ok sem tocar no banco (nunca falha por causa do Postgres)', () => {
    expect(controller.status()).toEqual({ status: 'ok', service: 'daleh-api' });
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  it('"/health/db" faz uma query real — alvo do keep-alive que mantém o Supabase ativo', async () => {
    const resultado = await controller.statusDb();

    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual({ status: 'ok', db: 'ok' });
  });

  it('"/health/db" propaga o erro se o banco estiver indisponível (nunca mascara falha real)', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('banco pausado'));

    await expect(controller.statusDb()).rejects.toThrow('banco pausado');
  });
});
