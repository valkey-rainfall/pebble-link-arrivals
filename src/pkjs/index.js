/**
 * Phone-side code — provides network proxy for watch fetch() calls.
 * The @moddable/pebbleproxy package transparently proxies HTTP requests
 * from the watch through the phone's internet connection.
 */
const moddableProxy = require("@moddable/pebbleproxy");

Pebble.addEventListener("ready", moddableProxy.readyReceived);
Pebble.addEventListener("appmessage", moddableProxy.appMessageReceived);
