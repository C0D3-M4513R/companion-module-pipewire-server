import type { Pipewire, PipewireNode, PipewireLink, PipewirePort } from 'pipewire'
const pipewire = import('pipewire')

export class PipewireClient {
	pipewire: Pipewire

	private constructor(pipewire: Pipewire) {
		this.pipewire = pipewire
		this.pipewire.startLoop()
	}

	static async new(): Promise<PipewireClient> {
		return new PipewireClient(new (await pipewire).Pipewire())
	}

	/**
	 * Gets all sink nodes (audio sinks)
	 */
	async getNodes(): Promise<PipewireNode[]> {
		const pipewireImport = await pipewire
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireNode => obj instanceof pipewireImport.PipewireNode)
	}

	/**
	 * Gets all port links (connections)
	 */
	async getConnections(): Promise<PipewireLink[]> {
		const pipewireImport = await pipewire
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireLink => obj instanceof pipewireImport.PipewireLink)
	}

	/**
	 * Gets all ports
	 */
	async getPorts(): Promise<PipewirePort[]> {
		const pipewireImport = await pipewire
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewirePort => obj instanceof pipewireImport.PipewirePort)
	}

	/**
	 * Creates a connection between source and sink ports
	 * Note: sourcePortId and sinkPortId should be port IDs, not node IDs
	 */
	async addConnection(sourceId: number, sinkId: number): Promise<void> {
		console.log(`addConnection called from ${sourceId} to ${sinkId}`)
		this.pipewire.createLink(sinkId, sourceId)
		console.log(`Connection ${sourceId}->${sinkId} created`)
	}

	/**
	 * Removes a connection by destroying the link object
	 * connectionId should be the link's object ID
	 */
	async removeConnection(id: number): Promise<boolean> {
		console.log(`removeConnection called for ${id}`)
		const link = this.pipewire.objects[id] as PipewireLink | undefined

		if (link && link instanceof (await pipewire).PipewireLink) {
			link.destroy()
			console.log(`Unlink ${id} succeeded`)
			return true
		} else {
			console.log(`Link ${id} not found`)
			return false
		}
	}

	close(): void {
		this.pipewire.stopLoop()
		console.log('Closing pipewire client')
	}
}
