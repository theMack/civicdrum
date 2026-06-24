/**
 * drumK — civicDrum Civic Kernel
 *
 * Political shocks map to system interrupts.
 * Human resources (lawyers, organizers, canvassers) map to hardware.
 * The kernel schedules, routes, and coordinates the coalition's response.
 *
 * Architecture mirrors a Linux microkernel:
 *   - IRQ controller: political threats as hardware interrupts
 *   - Process scheduler: coalition resource allocation
 *   - Virtual memory: federated, encrypted org data isolation
 *   - HAL: adapters normalizing LegiScan, GIS, Census APIs
 */

export type IRQLevel = 1 | 2 | 3 | 4;

export interface IRQType {
  id: string;
  priority: IRQLevel;
  name: string;
  module: string;
}

export const IRQ: Record<string, IRQType> = {
  LEGISLATIVE:  { id: 'IRQ_1', priority: 1, name: 'Legislative threat',             module: 'Metronome'   },
  PURGE:        { id: 'IRQ_2', priority: 1, name: 'Voter roll challenge',            module: 'Cadence'     },
  REDISTRICT:   { id: 'IRQ_3', priority: 1, name: 'Redistricting violation',         module: 'Resonator'   },
  FELONY:       { id: 'IRQ_4', priority: 2, name: 'Felony disenfranchisement risk',  module: 'Ledger'      },
  QUEUE:        { id: 'IRQ_5', priority: 2, name: 'Polling place wait crisis',       module: 'Metronome'   },
  DOC_BARRIER:  { id: 'IRQ_6', priority: 3, name: 'Citizenship doc barrier',         module: 'Echo'        },
};

export interface Interrupt {
  irq: IRQType;
  payload: Record<string, unknown>;
  timestamp: string;
  status: 'pending' | 'handling' | 'handled' | 'error';
  error?: string;
}

export type IRQHandler = (payload: Record<string, unknown>) => Promise<void> | void;

export class DrumKernel {
  private interruptQueue: Interrupt[] = [];
  private handlers: Map<string, IRQHandler[]> = new Map();
  private log: Array<{ event: string; data: unknown; ts: number }> = [];

  on(irqId: string, handler: IRQHandler): this {
    if (!this.handlers.has(irqId)) this.handlers.set(irqId, []);
    this.handlers.get(irqId)!.push(handler);
    return this;
  }

  raise(irqType: IRQType, payload: Record<string, unknown> = {}): Interrupt {
    const interrupt: Interrupt = {
      irq: irqType,
      payload,
      timestamp: new Date().toISOString(),
      status: 'pending',
    };

    this.interruptQueue.push(interrupt);
    this.interruptQueue.sort((a, b) => a.irq.priority - b.irq.priority);
    this._log('IRQ_RAISED', interrupt);
    this._dispatch(interrupt);
    return interrupt;
  }

  private async _dispatch(interrupt: Interrupt): Promise<void> {
    const handlers = this.handlers.get(interrupt.irq.id) || [];
    for (const handler of handlers) {
      try {
        interrupt.status = 'handling';
        await handler(interrupt.payload);
        interrupt.status = 'handled';
        this._log('IRQ_HANDLED', { id: interrupt.irq.id, module: interrupt.irq.module });
      } catch (err) {
        interrupt.status = 'error';
        interrupt.error = err instanceof Error ? err.message : String(err);
        this._log('IRQ_ERROR', { interrupt, error: interrupt.error });
      }
    }
  }

  private _log(event: string, data: unknown): void {
    this.log.push({ event, data, ts: Date.now() });
  }

  getQueue(): Interrupt[]  { return this.interruptQueue; }
  getLogs():  typeof this.log { return this.log; }
  getPendingByModule(module: string): Interrupt[] {
    return this.interruptQueue.filter(
      i => i.irq.module === module && i.status === 'pending'
    );
  }
}

export const kernel = new DrumKernel();
