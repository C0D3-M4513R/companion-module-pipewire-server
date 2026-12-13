import type ModuleInstance from './main.js'
import type { JsonValue } from '@companion-module/base'
import { nodeChoices } from './misc.js'
import { toLinkInfo } from './variables.js'

export type Feedbacks = {
	links_nodes: {
		type: 'value'
		options: {
			sourceIds: number[]
			sinkIds: number[]
		}
	}
}

export function UpdateFeedbacks(self: ModuleInstance): void {
	const nodes = self.pipewireClient?.getNodes() ?? []

	self.setFeedbackDefinitions({
		links_nodes: {
			type: 'value',
			name: 'Links between Nodes',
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
			],
			callback(event): JsonValue {
				return (
					self.pipewireClient
						?.getConnections()
						.filter(
							(k) => event.options.sinkIds.includes(k.inputNode) && event.options.sourceIds.includes(k.outputNode),
						)
						.map(toLinkInfo) ?? []
				)
			},
		},
	})
}
