// Expo detects the monorepo automatically; this file is the place to extend Metro later.
const { getDefaultConfig } = require("expo/metro-config");

module.exports = getDefaultConfig(__dirname);
