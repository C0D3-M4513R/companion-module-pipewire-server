import type { Pipewire, PipewireNode, PipewireLink, PipewirePort } from 'pipewire'
import { createModuleLogger } from '@companion-module/base'

const pipewire = async () => import('pipewire')
const LOGGER = createModuleLogger('pipewire')

export class PipewireClient {
	pipewire: Pipewire

	private constructor(pipewire: Pipewire) {
		this.pipewire = pipewire
		this.pipewire.startLoop()
	}

	static async new(): Promise<PipewireClient> {
		const pipewireImport = await pipewire()
		return new PipewireClient(new pipewireImport.Pipewire())
	}

	/**
	 * Gets all sink nodes (audio sinks)
	 */
	async getNodes(): Promise<PipewireNode[]> {
		const pipewireImport = await pipewire()
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireNode => obj instanceof pipewireImport.PipewireNode)
	}

	/**
	 * Gets all port links (connections)
	 */
	async getConnections(): Promise<PipewireLink[]> {
		const pipewireImport = await pipewire()
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireLink => obj instanceof pipewireImport.PipewireLink)
	}

	/**
	 * Gets all ports
	 */
	async getPorts(): Promise<PipewirePort[]> {
		const pipewireImport = await pipewire()
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewirePort => obj instanceof pipewireImport.PipewirePort)
	}

	/**
	 * Creates a connection between source and sink ports
	 * Note: sourcePortId and sinkPortId should be port IDs, not node IDs
	 */
	async addConnection(sourceId: number, sinkId: number): Promise<void> {
		LOGGER.debug(`addConnection called from ${sourceId} to ${sinkId}`)
		this.pipewire.createLink(sinkId, sourceId)
		LOGGER.debug(`Connection ${sourceId}->${sinkId} created`)
	}

	/**
	 * Removes a connection by destroying the link object
	 * connectionId should be the link's object ID
	 */
	async removeConnection(id: number): Promise<boolean> {
		LOGGER.debug(`removeConnection called for ${id}`)
		const link = this.pipewire.objects[id] as PipewireLink | undefined

		if (link && link instanceof (await import('pipewire')).PipewireLink) {
			link.destroy()
			LOGGER.debug(`Unlink ${id} succeeded`)
			return true
		} else {
			LOGGER.debug(`Link ${id} not found`)
			return false
		}
	}

	close(): void {
		this.pipewire.stopLoop()
		LOGGER.info('Closing pipewire client')
	}
}
