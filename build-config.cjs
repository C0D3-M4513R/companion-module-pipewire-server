// Externalize pipewire so that it and its native koffi bindings
// are installed alongside the module instead of being bundled.
module.exports = {
	externals: ['pipewire'],
};