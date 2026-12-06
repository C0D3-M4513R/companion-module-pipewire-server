import { PipewireClient } from './pipewire.js'

void (async () => {
	console.log('Starting PipewireClient sendRequest missing method test')
	const client = new PipewireClient('localhost', 8000)
	// Remove sendRequest if exists
	const pipewireAny = client.pipewire as any
	pipewireAny.sendRequest = undefined

	let passed = false
	try {
		await client.sendRequest('testRequest')
		console.error('FAIL: Expected error but got success')
	} catch (e: any) {
		console.log('Caught error:', e.message)
		if (e.message.includes('sendRequest not supported')) {
			passed = true
		}
	}
	client.close()
	if (passed) {
		console.log('PASS: sendRequest correctly throws when missing')
	} else {
		console.error('FAIL: sendRequest did not throw expected error')
	}
})()
