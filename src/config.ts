import { type SomeCompanionConfigField } from '@companion-module/base'

//export type ModuleConfig = {}
export type Config = {
	pollInterval: number
	pollTimeout: number
	refreshWait: number
}

export function GetConfigFields(): SomeCompanionConfigField[] {
	return [
		{
			id: 'pollInterval',
			label: 'Poll Interval (ms)',
			type: 'number',
			default: 10,
			min: 1,
			max: Number.MAX_SAFE_INTEGER,
			width: 6,
		},
		{
			id: 'pollTimeout',
			label: 'Poll Timeout (ms)',
			type: 'number',
			default: 1,
			min: 1,
			max: Number.MAX_SAFE_INTEGER,
			width: 6,
		},
		{
			id: 'refreshWait',
			label: 'Refresh Wait (ms)',
			type: 'number',
			default: 50,
			min: 0,
			max: Number.MAX_SAFE_INTEGER,
			width: 6,
		},
	]
}
