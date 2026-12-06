import type ModuleInstance from './main.js'

export type ActionsSchema = {
	sample_action: {
		options: {
			num: number
		}
	}
	set_input_gain: {
		options: {
			sourceId: string
			gain: number
		}
	}
	adjust_input_gain: {
		options: {
			sourceId: string
			delta: number
		}
	}
	set_output_gain: {
		options: {
			sinkId: string
			gain: number
		}
	}
	adjust_output_gain: {
		options: {
			sinkId: string
			delta: number
		}
	}
	add_connection: {
		options: {
			sourceId: string
			sinkId: string
		}
	}
	remove_connection: {
		options: {
			connectionId: string
		}
	}
}

export function UpdateActions(self: ModuleInstance): void {
	self.setActionDefinitions({
		sample_action: {
			name: 'My First Action',
			options: [
				{
					id: 'num',
					type: 'number',
					label: 'Test',
					default: 5,
					min: 0,
					max: 100,
				},
			],
			callback: async (event) => {
				console.log('Hello world!', event.options.num)
			},
		},
		set_input_gain: {
			name: 'Set Input Gain',
			options: [
				{ id: 'sourceId', type: 'textinput', label: 'Source ID' },
				{ id: 'gain', type: 'number', label: 'Gain', default: 0, min: -100, max: 100 },
			],
			callback: async (event) => {
				await self.pipewireClient?.setSourceGain(event.options.sourceId, event.options.gain)
			},
		},
		adjust_input_gain: {
			name: 'Adjust Input Gain',
			options: [
				{ id: 'sourceId', type: 'textinput', label: 'Source ID' },
				{ id: 'delta', type: 'number', label: 'Delta', default: 0, min: -100, max: 100 },
			],
			callback: async (event) => {
				await self.pipewireClient?.adjustSourceGain(event.options.sourceId, event.options.delta)
			},
		},
		set_output_gain: {
			name: 'Set Output Gain',
			options: [
				{ id: 'sinkId', type: 'textinput', label: 'Sink ID' },
				{ id: 'gain', type: 'number', label: 'Gain', default: 0, min: -100, max: 100 },
			],
			callback: async (event) => {
				await self.pipewireClient?.setSinkGain(event.options.sinkId, event.options.gain)
			},
		},
		adjust_output_gain: {
			name: 'Adjust Output Gain',
			options: [
				{ id: 'sinkId', type: 'textinput', label: 'Sink ID' },
				{ id: 'delta', type: 'number', label: 'Delta', default: 0, min: -100, max: 100 },
			],
			callback: async (event) => {
				await self.pipewireClient?.adjustSinkGain(event.options.sinkId, event.options.delta)
			},
		},
		add_connection: {
			name: 'Add Connection',
			options: [
				{ id: 'sourceId', type: 'textinput', label: 'Source ID' },
				{ id: 'sinkId', type: 'textinput', label: 'Sink ID' },
			],
			callback: async (event) => {
				await self.pipewireClient?.addConnection(event.options.sourceId, event.options.sinkId)
			},
		},
		remove_connection: {
			name: 'Remove Connection',
			options: [{ id: 'connectionId', type: 'textinput', label: 'Connection ID' }],
			callback: async (event) => {
				await self.pipewireClient?.removeConnection(event.options.connectionId)
			},
		},
	})
}
