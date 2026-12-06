import { Pipewire, PipewireNode, PipewireLink, spa_prop, spa_type } from 'pipewire'

export type PipewireObjectType = 'source' | 'sink' | 'application' | 'link'

export interface PipewireObjectInfo {
	id: number
	type: string
	nodeName?: string
	props: { [key: string]: string }
}

export class PipewireClient {
	host: string
	port: number
	pipewire: Pipewire
	private gainMap: Map<string, number>

	constructor(host: string, port: number) {
		this.host = host
		this.port = port
		this.pipewire = new Pipewire()
		this.gainMap = new Map<string, number>()
		console.log(`PipewireClient created for ${host}:${port}`)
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
	 * Gets all source nodes (audio sources)
	 */
	getSources(): PipewireNode[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter(
			(obj): obj is PipewireNode => obj instanceof PipewireNode && obj.type === 'PipeWire:Interface:Source',
		)
	}

	/**
	 * Gets all sink nodes (audio sinks)
	 */
	getSinks(): PipewireNode[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter(
			(obj): obj is PipewireNode => obj instanceof PipewireNode && obj.type === 'PipeWire:Interface:Sink',
		)
	}

	/**
	 * Gets all application nodes
	 */
	getApps(): PipewireNode[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter(
			(obj): obj is PipewireNode => obj instanceof PipewireNode && obj.type === 'PipeWire:Interface:Application',
		)
	}

	/**
	 * Gets all port links (connections)
	 */
	getConnections(): PipewireLink[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireLink => obj instanceof PipewireLink)
	}

	/**
	 * Sets the gain/volume for a source node
	 */
	async setSourceGain(sourceId: string, gain: number): Promise<void> {
		console.log(`setSourceGain called for ${sourceId} with gain ${gain}`)
		const id = parseInt(sourceId, 10)
		const source = this.pipewire.objects[id] as PipewireNode | undefined

		if (source && source instanceof PipewireNode) {
			source.setParam(PipewireNode.spa_param_type.SPA_PARAM_Props, {
				type: spa_type.SPA_TYPE_Object,
				objectType: 0,
				contents: {
					[spa_prop.SPA_PROP_volume]: { type: spa_type.SPA_TYPE_Float, value: gain },
				},
			})
			this.gainMap.set(source.id.toString(), gain)
			console.log(`Source ${sourceId} volume set to ${gain}`)
		} else {
			console.log(`Source ${sourceId} not found`)
		}
	}

	/**
	 * Adjusts the gain/volume for a source node by delta
	 * Reads current gain from gainMap, adds delta, and sets the new value
	 */
	async adjustSourceGain(sourceId: string, delta: number): Promise<void> {
		console.log(`adjustSourceGain called for ${sourceId} with delta ${delta}`)
		const id = parseInt(sourceId, 10)
		const source = this.pipewire.objects[id] as PipewireNode | undefined

		if (source && source instanceof PipewireNode) {
			const currentGain = this.gainMap.get(source.id.toString()) ?? 1.0
			const newGain = currentGain + delta
			source.setParam(PipewireNode.spa_param_type.SPA_PARAM_Props, {
				type: spa_type.SPA_TYPE_Object,
				objectType: 0,
				contents: {
					[spa_prop.SPA_PROP_volume]: { type: spa_type.SPA_TYPE_Float, value: newGain },
				},
			})
			this.gainMap.set(source.id.toString(), newGain)
			console.log(`Source ${sourceId} volume adjusted from ${currentGain} to ${newGain}`)
		} else {
			console.log(`Source ${sourceId} not found`)
		}
	}

	/**
	 * Sets the gain/volume for a sink node
	 */
	async setSinkGain(sinkId: string, gain: number): Promise<void> {
		console.log(`setSinkGain called for ${sinkId} with gain ${gain}`)
		const id = parseInt(sinkId, 10)
		const sink = this.pipewire.objects[id] as PipewireNode | undefined

		if (sink && sink instanceof PipewireNode) {
			sink.setParam(PipewireNode.spa_param_type.SPA_PARAM_Props, {
				type: spa_type.SPA_TYPE_Object,
				objectType: 0,
				contents: {
					[spa_prop.SPA_PROP_volume]: { type: spa_type.SPA_TYPE_Float, value: gain },
				},
			})
			this.gainMap.set(sink.id.toString(), gain)
			console.log(`Sink ${sinkId} volume set to ${gain}`)
		} else {
			console.log(`Sink ${sinkId} not found`)
		}
	}

	/**
	 * Adjusts the gain/volume for a sink node by delta
	 * Reads current gain from gainMap, adds delta, and sets the new value
	 */
	async adjustSinkGain(sinkId: string, delta: number): Promise<void> {
		console.log(`adjustSinkGain called for ${sinkId} with delta ${delta}`)
		const id = parseInt(sinkId, 10)
		const sink = this.pipewire.objects[id] as PipewireNode | undefined

		if (sink && sink instanceof PipewireNode) {
			const currentGain = this.gainMap.get(sink.id.toString()) ?? 1.0
			const newGain = currentGain + delta
			sink.setParam(PipewireNode.spa_param_type.SPA_PARAM_Props, {
				type: spa_type.SPA_TYPE_Object,
				objectType: 0,
				contents: {
					[spa_prop.SPA_PROP_volume]: { type: spa_type.SPA_TYPE_Float, value: newGain },
				},
			})
			this.gainMap.set(sink.id.toString(), newGain)
			console.log(`Sink ${sinkId} volume adjusted from ${currentGain} to ${newGain}`)
		} else {
			console.log(`Sink ${sinkId} not found`)
		}
	}

	/**
	 * Creates a connection between source and sink ports
	 * Note: sourcePortId and sinkPortId should be port IDs, not node IDs
	 */
	async addConnection(sourcePortId: string, sinkPortId: string): Promise<void> {
		console.log(`addConnection called from ${sourcePortId} to ${sinkPortId}`)
		const sourceId = parseInt(sourcePortId, 10)
		const sinkId = parseInt(sinkPortId, 10)

		this.pipewire.createLink(sinkId, sourceId)
		console.log(`Connection ${sourcePortId}->${sinkPortId} created`)
	}

	/**
	 * Removes a connection by destroying the link object
	 * connectionId should be the link's object ID
	 */
	async removeConnection(connectionId: string): Promise<void> {
		console.log(`removeConnection called for ${connectionId}`)
		const id = parseInt(connectionId, 10)
		const link = this.pipewire.objects[id] as PipewireLink | undefined

		if (link && link instanceof PipewireLink) {
			link.destroy()
			console.log(`Unlink ${connectionId} succeeded`)
		} else {
			console.log(`Link ${connectionId} not found`)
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
