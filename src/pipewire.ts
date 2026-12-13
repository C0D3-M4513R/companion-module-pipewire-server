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
		this.pipewire.createLink(sinkId, sourceId, { 'object.linger': 'true' })
		LOGGER.debug(`Connection ${sourceId}->${sinkId} created`)
	}

	/**
	 * Creates a connection between source and sink Nodes
	 * Note: sourceNodeId and sinkNodeId should be node IDs, not port IDs
	 */
	addConnectionNode(sourceIds: number[], sinkIds: number[], matchChannels: boolean): void {
		const ports = this.getPorts()
		for (const source of sourceIds.map((k) => ports.filter((n) => n.nodeId == k)).flat()) {
			for (const sink of sinkIds.map((k) => ports.filter((n) => n.nodeId == k)).flat()) {
				if (source.portDirection !== 'out' || sink.portDirection !== 'in') {
					LOGGER.debug(
						`Skipping creating a connection between ${source.id} and ${sink.id}, because the port directions do not make sense.`,
					)
					continue
				}
				if (matchChannels && source.props['audio.channel'] !== sink.props['audio.channel']) {
					LOGGER.debug(
						`Skipping creating a connection between ${source.id} and ${sink.id}, because the audio channels do not match: ${source.props['audio.channel']} !== ${sink.props['audio.channel']}`,
					)
					continue
				}
				this.addConnection(source.id, sink.id)
			}
		}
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
