type DropdownChoiceOption = { id: number; label: string }

/**
 * Builds dropdown choices from a list of PipeWire nodes
 */
export function nodeChoices(nodes: { id: number; nodeName?: string }[]): DropdownChoiceOption[] {
	return nodes.map((node) => ({
		id: node.id,
		label: node.nodeName || `Node ${node.id}`,
	}))
}
