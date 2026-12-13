import type ModuleInstance from './main.js'
import { nodeChoices } from './misc.js'

/**
 * Action definitions of this module.
 * The sourceIds/sinkIds of the gain actions are volume_supervisor node ids
 * (backend-native pactl/wpctl indices) as returned by volumeControl.getStatus(),
 * not PipeWire node ids.
 */
export type ActionsSchema = {
	add_connection: {
		options: {
			sourceIds: number[]
			sinkIds: number[]
		}
	}
	add_connection_node: {
		options: {
			sourceIds: number[]
			sinkIds: number[]
			matchChannels: boolean
		}
	}
	toggle_connection_node: {
		options: {
			sourceIds: number[]
			sinkIds: number[]
			matchChannels: boolean
		}
		result: boolean
	}
	remove_connection: {
		options: {
			connectionIds: number[]
		}
		result: boolean[]
	}
}

export function UpdateActions(self: ModuleInstance): void {
	const connections = self.pipewireClient?.getConnections() ?? []
	const ports = self.pipewireClient?.getPorts() ?? []
	const nodes = self.pipewireClient?.getNodes() ?? []

	self.setActionDefinitions({
		add_connection: {
			name: 'Add Connection between Ports',
			options: [
				{
					id: 'sourceIds',
					type: 'multidropdown',
					label: 'Sources',
					default: [],
					choices: nodeChoices(ports),
					sortSelection: true,
				},
				{
					id: 'sinkIds',
					type: 'multidropdown',
					label: 'Sinks',
					default: [],
					choices: nodeChoices(ports),
					sortSelection: true,
				},
			],
			callback: (event) => {
				for (const sourceId of event.options.sourceIds) {
					for (const sinkId of event.options.sinkIds) {
						self.pipewireClient?.addConnection(sourceId, sinkId)
					}
				}
			},
		},
		add_connection_node: {
			name: 'Add Connection between Nodes',
			options: [
				{
					id: 'sourceIds',
					type: 'multidropdown',
					label: 'Sources',
					default: [],
					choices: nodeChoices(nodes),
					sortSelection: true,
				},
				{
					id: 'sinkIds',
					type: 'multidropdown',
					label: 'Sinks',
					default: [],
					choices: nodeChoices(nodes),
					sortSelection: true,
				},
				{
					id: 'matchChannels',
					type: 'checkbox',
					label: 'Match Channels',
					default: true,
				},
			],
			callback: (event) => {
				self.pipewireClient?.addConnectionNode(
					event.options.sourceIds,
					event.options.sinkIds,
					event.options.matchChannels,
				)
			},
		},
		toggle_connection_node: {
			name: 'Toggle Connection between Nodes',
			options: [
				{
					id: 'sourceIds',
					type: 'multidropdown',
					label: 'Sources',
					default: [],
					choices: nodeChoices(nodes),
					sortSelection: true,
				},
				{
					id: 'sinkIds',
					type: 'multidropdown',
					label: 'Sinks',
					default: [],
					choices: nodeChoices(nodes),
					sortSelection: true,
				},
				{
					id: 'matchChannels',
					type: 'checkbox',
					label: 'Match Channels',
					default: true,
				},
			],
			hasResult: true,
			callback: (event) => {
				const links = connections.filter(
					(k) => event.options.sinkIds.includes(k.inputNode) && event.options.sourceIds.includes(k.outputNode),
				)
				if (links.length > 0) {
					for (const link of links) {
						link.destroy()
					}
					return false
				}
				self.pipewireClient?.addConnectionNode(
					event.options.sourceIds,
					event.options.sinkIds,
					event.options.matchChannels,
				)
				return true
			},
		},
		remove_connection: {
			name: 'Remove Connection',
			options: [
				{
					id: 'connectionIds',
					type: 'multidropdown',
					label: 'Connections',
					default: [],
					choices: connections.map((link) => ({ id: link.id.toString(), label: `Link ${link.id}` })),
					sortSelection: true,
				},
			],
			hasResult: true,
			callback: (event) => {
				return event.options.connectionIds.map((k) => self.pipewireClient?.removeConnection(k) ?? false)
			},
		},
	})
}
