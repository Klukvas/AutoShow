import type { AppConfig } from '../../config/config.module';
import { InstallationService } from '../installation/installation.service';
import type { CreateLeadDto } from './dto/create-lead.dto';
import { LeadsService } from './leads.service';

const callback = {
  type: 'callback',
  name: 'Ivan',
  phone: '+380 50 111 22 33',
  email: 'ivan@example.com',
  listingId: '4ea423c9-682c-47c6-8936-89afcefeca17',
} as CreateLeadDto;

function makeService(installationId: string) {
  const svc = Object.create(LeadsService.prototype) as LeadsService;
  const config = {
    INSTALLATION_ID: installationId,
    DEMO_DISCLAIMER_INSTALLATION_ID: 'demo',
    LEAD_RATE_PER_HOUR: 5,
  } as AppConfig;
  const leads = {
    create: jest.fn((lead: object) => lead),
    save: jest.fn(async (lead: object) => ({ ...lead, id: 'lead-1' })),
  };
  const listings = { findOne: jest.fn().mockResolvedValue({ id: callback.listingId }) };
  const notifications = { enqueue: jest.fn().mockResolvedValue(undefined) };
  const client = {
    set: jest.fn().mockResolvedValue('OK'),
    get: jest.fn(),
    del: jest.fn(),
    incr: jest.fn().mockResolvedValue(1),
    expire: jest.fn().mockResolvedValue(1),
  };
  const logger = { log: jest.fn(), warn: jest.fn(), error: jest.fn() };
  Object.assign(svc, {
    installation: new InstallationService(config),
    config,
    leads,
    listings,
    notifications,
    redis: { client },
    logger,
  });
  return { svc, leads, listings, notifications, client, logger };
}

describe('LeadsService.create demo mode', () => {
  it('returns a fresh success without database, Redis or notification work', async () => {
    const { svc, leads, listings, notifications, client, logger } = makeService('demo');

    const result = await svc.create(callback, '203.0.113.7', 'draft-key-1');

    expect(result).toEqual({
      id: expect.stringMatching(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/),
      status: 'new',
    });
    expect(listings.findOne).not.toHaveBeenCalled();
    expect(leads.create).not.toHaveBeenCalled();
    expect(leads.save).not.toHaveBeenCalled();
    expect(notifications.enqueue).not.toHaveBeenCalled();
    for (const command of Object.values(client)) expect(command).not.toHaveBeenCalled();
    expect(logger.log.mock.calls).toEqual([['Demo lead accepted without storage or notification']]);
  });

  it('saves and notifies when the installation ID does not match', async () => {
    const { svc, leads, notifications, client } = makeService('dealer');

    const result = await svc.create(callback, '203.0.113.7', 'draft-key-1');

    expect(result).toMatchObject({ id: 'lead-1', status: 'new' });
    expect(client.set).toHaveBeenCalled();
    expect(client.incr).toHaveBeenCalled();
    expect(leads.save).toHaveBeenCalledTimes(1);
    expect(notifications.enqueue).toHaveBeenCalledWith('telegram', expect.any(Object));
  });
});
