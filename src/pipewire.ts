import { Pipewire, PipewireNode, PipewireLink, PipewirePort } from 'pipewire'

export type PipewireObjectType = 'source' | 'sink' | 'application' | 'link'

export interface PipewireObjectInfo {
	id: number
	type: string
	nodeName?: string
	props: { [key: string]: string }
}

export class PipewireClient {
	pipewire: Pipewire

	constructor() {
		this.pipewire = new Pipewire()
		this.pipewire.startLoop()
	}

	/**
	 * Gets all objects from the pipewire registry
	 */
	getObjects(): PipewireObjectInfo[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.map((obj) => ({
			id: obj.id,
			type: obj.type,
			nodeName: obj instanceof PipewireNode ? obj.nodeName : undefined,
			props: obj.props,
		}))
	}

	/**
	 * Gets an object by its ID
	 */
	getObject(id: number): PipewireObjectInfo | null {
		const obj = this.pipewire.objects[id]
		if (!obj) return null
		return {
			id: obj.id,
			type: obj.type,
			nodeName: obj instanceof PipewireNode ? obj.nodeName : undefined,
			props: obj.props,
		}
	}

	/**
	 * Gets all sink nodes (audio sinks)
	 */
	getNodes(): PipewireNode[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireNode => obj instanceof PipewireNode)
	}

	/**
	 * Gets all port links (connections)
	 */
	getConnections(): PipewireLink[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireLink => obj instanceof PipewireLink)
	}

	/**
	 * Gets all ports
	 */
	getPorts(): PipewirePort[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewirePort => obj instanceof PipewirePort)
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

		if (link && link instanceof PipewireLink) {
			link.destroy()
			console.log(`Unlink ${id} succeeded`)
			return true
		} else {
			console.log(`Link ${id} not found`)
			return false
		}
	}

	/**
	 * Sends a raw request via the underlying pipewire binding, if supported
	 */
	async sendRequest(request: string, ...args: unknown[]): Promise<unknown> {
		const pipewireAny = this.pipewire as unknown as { sendRequest?: (...a: unknown[]) => unknown }
		if (typeof pipewireAny.sendRequest !== 'function') {
			throw new Error('sendRequest not supported by the underlying pipewire binding')
		}
		return pipewireAny.sendRequest(request, ...args)
	}

	close(): void {
		this.pipewire.stopLoop()
		console.log('Closing pipewire client')
	}
}
