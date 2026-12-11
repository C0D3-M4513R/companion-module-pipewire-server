import type ModuleInstance from './main.js'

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
	remove_connection: {
		options: {
			connectionIds: number[]
		}
		result: boolean[]
	}
}

type DropdownChoiceOption = { id: number; label: string }

/**
 * Builds dropdown choices from a list of PipeWire nodes
 */
function nodeChoices(nodes: { id: number; nodeName?: string }[]): DropdownChoiceOption[] {
	return nodes.map((node) => ({
		id: node.id,
		label: node.nodeName || `Node ${node.id}`,
	}))
}

export async function UpdateActions(self: ModuleInstance): Promise<void> {
	const connections = (await self.pipewireClient?.getConnections()) ?? []
	const ports = (await self.pipewireClient?.getPorts()) ?? []

	self.setActionDefinitions({
		add_connection: {
			name: 'Add Connection',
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
			callback: async (event) => {
				for (const sourceId of event.options.sourceIds) {
					for (const sinkId of event.options.sinkIds) {
						await self.pipewireClient?.addConnection(sourceId, sinkId)
					}
				}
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
			callback: async (event) => {
				return Promise.all(
					event.options.connectionIds.map(async (k) => self.pipewireClient?.removeConnection(k) ?? false),
				)
			},
		},
	})
}
