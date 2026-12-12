import {
	type CompanionFeedbackSchema,
	type CompanionOptionValues,
	InstanceBase,
	InstanceStatus,
	type SomeCompanionConfigField,
} from '@companion-module/base'
import { type Config, GetConfigFields } from './config.js'
import { PipewireClient } from './pipewire.js'
import { UpdateVariableDefinitions, UpdateVariableValues, type VariablesSchema } from './variables.js'
import { UpgradeScripts } from './upgrades.js'
import { UpdateActions, type ActionsSchema } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdatePresets } from './presets.js'

export interface ModuleSchema {
	config: Config
	secrets: undefined
	actions: ActionsSchema
	feedbacks: Record<string, CompanionFeedbackSchema<CompanionOptionValues>>
	variables: VariablesSchema
}

export { UpgradeScripts }

export default class ModuleInstance extends InstanceBase<ModuleSchema> {
	pipewireClient?: PipewireClient
	private refreshTimer?: NodeJS.Timeout

	constructor(internal: unknown) {
		super(internal)
	}

	async init(config: Config): Promise<void> {
		try {
			const pipewire = await import('pipewire')
			this.pipewireClient = new PipewireClient(pipewire, config)
		} catch (e) {
			this.updateStatus(InstanceStatus.BadConfig, `No PipeWire Library present? Error: ${String(e)}`)
			return
		}

		this.updateStatus(InstanceStatus.Ok)

		this.updateVariableDefinitions() // export variable definitions
		this.updateVariableValues() // fill list variables
		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updatePresets() // export Presets

		// Debounced refresh of dynamic choices and list variables on registry changes
		this.pipewireClient.pipewire.on('objectAdded', this.refreshObjects)
		this.pipewireClient.pipewire.on('objectRemoved', this.refreshObjects)
	}

	// When module gets deleted
	async destroy(): Promise<void> {
		this.log('debug', 'destroy')
		clearTimeout(this.refreshTimer)
		this.refreshTimer = undefined

		if (typeof this.pipewireClient === 'undefined') return
		this.pipewireClient.pipewire.off('objectAdded', this.refreshObjects)
		this.pipewireClient.pipewire.off('objectRemoved', this.refreshObjects)
		this.pipewireClient.close()
		this.pipewireClient = undefined
	}

	async configUpdated(config: Config): Promise<void> {
		await this.destroy()
		await this.init(config)
	}

	// Return config fields for web config
	getConfigFields(): SomeCompanionConfigField[] {
		return GetConfigFields()
	}

	updateActions(): void {
		UpdateActions(this)
	}

	updateFeedbacks(): void {
		UpdateFeedbacks(this)
	}

	updatePresets(): void {
		UpdatePresets(this)
	}

	updateVariableDefinitions(): void {
		UpdateVariableDefinitions(this)
	}

	updateVariableValues(): void {
		UpdateVariableValues(this)
	}

	/**
	 * Debounced refresh of dynamic action choices and list variables
	 */
	private refreshObjects = (): void => {
		if (this.refreshTimer) {
			clearTimeout(this.refreshTimer)
		}
		this.refreshTimer = setTimeout(() => {
			void this.doRefresh()
		}, 500)
	}

	/**
	 * Refreshes the volume cache, then updates action choices and list variables
	 */
	private async doRefresh(): Promise<void> {
		this.updateActions()
		this.updateVariableValues()
		this.refreshTimer = undefined
	}
}
