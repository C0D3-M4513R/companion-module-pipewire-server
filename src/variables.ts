import type ModuleInstance from './main.js'
import { type PipewireLink, type PipewireNode, PipewireObject, type PipewirePort } from 'pipewire'

export type PipewireObjectInfo = {
	id: number
	permissions: {
		value: number
		invalid: boolean
		r: boolean
		w: boolean
		x: boolean
		m: boolean
		l: boolean
	}
	type: string
	version: number
	props: { [key: string]: string }
	objectSerial: number
}
/**
 * Full info about a PipeWire node, exposed via the nodes variables
 */
export type PipewireNodeInfo = {
	objectSerial: number
	nodeName: string
	factoryId: number
} & PipewireObjectInfo
/**
 * Full info about a PipeWire Port, exposed via the ports variables
 */
export type PipewirePortInfo = {
	objectPath: string
	portId: number
	portName: string
	portDirection: 'out' | 'in'
	portAlias: string
	portGroup: string
	nodeId: number
} & PipewireObjectInfo
/**
 * Full info about a PipeWire Connection, exposed via the connections variables
 */
export type PipewireLinkInfo = {
	factoryId: number
	outputPort: number
	inputPort: number
	outputNode: number
	inputNode: number
} & PipewireObjectInfo

export type VariablesSchema = {
	pipewire_nodes: PipewireNodeInfo[]
	pipewire_ports: PipewirePortInfo[]
	pipewire_connections: PipewireLinkInfo[]
}

export function UpdateVariableDefinitions(self: ModuleInstance): void {
	self.setVariableDefinitions({
		pipewire_nodes: { name: 'Combined List of all PipeWire Nodes' },
		pipewire_ports: { name: 'List of all PipeWire Ports' },
		pipewire_connections: { name: 'List of all PipeWire Links' },
	})
}

/**
 * Maps a PipeWire node to its full info object for the list variables
 */
function toObjectInfo(node: PipewireObject): PipewireObjectInfo {
	return {
		id: node.id,
		permissions: {
			value: node.permissions,
			r: (node.permissions & 0x400) != 0,
			w: (node.permissions & 0x200) != 0,
			x: (node.permissions & 0x100) != 0,
			m: (node.permissions & 0x020) != 0,
			l: (node.permissions & 0x010) != 0,
			invalid: node.permissions == 0xffffffff,
		},
		type: node.type,
		version: node.version,
		props: node.props,
		objectSerial: node.objectSerial,
	}
}
/**
 * Maps a PipeWire node to its full info object for the list variables
 */
function toNodeInfo(node: PipewireNode): PipewireNodeInfo {
	return {
		nodeName: node.nodeName ?? '',
		factoryId: node.factoryId ?? 0,
		...toObjectInfo(node),
	}
}
function toPortInfo(node: PipewirePort): PipewirePortInfo {
	return {
		objectPath: node.objectPath,
		portId: node.portId,
		portName: node.portName,
		portDirection: node.portDirection,
		portAlias: node.portAlias,
		portGroup: node.portGroup,
		nodeId: node.nodeId,
		...toObjectInfo(node),
	}
}
function toLinkInfo(node: PipewireLink): PipewireLinkInfo {
	return {
		factoryId: node.factoryId,
		outputPort: node.outputPort,
		inputPort: node.inputPort,
		outputNode: node.outputNode,
		inputNode: node.inputNode,
		...toObjectInfo(node),
	}
}

/**
 * Updates the list variables with the full node info objects
 */
export async function UpdateVariableValues(self: ModuleInstance): Promise<void> {
	self.setVariableValues({
		pipewire_nodes: ((await self.pipewireClient?.getNodes()) ?? []).map(toNodeInfo),
		pipewire_ports: ((await self.pipewireClient?.getPorts()) ?? []).map(toPortInfo),
		pipewire_connections: ((await self.pipewireClient?.getConnections()) ?? []).map(toLinkInfo),
	})
}
