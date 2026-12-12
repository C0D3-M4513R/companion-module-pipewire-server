import type { Pipewire, PipewireNode, PipewireLink, PipewirePort } from 'pipewire'
import { createModuleLogger } from '@companion-module/base'
import type { Config } from './config.js'

const LOGGER = createModuleLogger('pipewire')

export class PipewireClient {
	pipewire: Pipewire
	pipewireClass: typeof import('pipewire')

	constructor(pipewireClass: typeof import('pipewire'), config: Config) {
		this.pipewire = new pipewireClass.Pipewire()
		this.pipewireClass = pipewireClass
		this.pipewire.startLoop(config.pollInterval, config.pollTimeout)
	}

	/**
	 * Gets all sink nodes (audio sinks)
	 */
	getNodes(): PipewireNode[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireNode => obj instanceof this.pipewireClass.PipewireNode)
	}

	/**
	 * Gets all port links (connections)
	 */
	getConnections(): PipewireLink[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewireLink => obj instanceof this.pipewireClass.PipewireLink)
	}

	/**
	 * Gets all ports
	 */
	getPorts(): PipewirePort[] {
		const objects = Object.values(this.pipewire.objects)
		return objects.filter((obj): obj is PipewirePort => obj instanceof this.pipewireClass.PipewirePort)
	}

	/**
	 * Creates a connection between source and sink ports
	 * Note: sourcePortId and sinkPortId should be port IDs, not node IDs
	 */
	addConnection(sourceId: number, sinkId: number): void {
		LOGGER.debug(`addConnection called from ${sourceId} to ${sinkId}`)
		this.pipewire.createLink(sinkId, sourceId)
		LOGGER.debug(`Connection ${sourceId}->${sinkId} created`)
	}

	/**
	 * Removes a connection by destroying the link object
	 * connectionId should be the link's object ID
	 */
	removeConnection(id: number): boolean {
		LOGGER.debug(`removeConnection called for ${id}`)
		const link = this.pipewire.objects[id] as PipewireLink | undefined

		if (link && link instanceof this.pipewireClass.PipewireLink) {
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
		this.pipewire.deinit()
		LOGGER.info('Closing pipewire client')
	}
}
