/**
 * Phone-side code — provides network proxy for watch fetch() calls.
 *
 * Requires: pebble package install @moddable/pebbleproxy
 * (This is a Pebble SDK package, not an npm package)
 *
 * The proxy transparently relays HTTP requests from the watch
 * through the phone's internet connection. No custom logic needed.
 */
const moddableProxy = require("@moddable/pebbleproxy");

Pebble.addEventListener("ready", moddableProxy.readyReceived);
Pebble.addEventListener("appmessage", moddableProxy.appMessageReceived);
