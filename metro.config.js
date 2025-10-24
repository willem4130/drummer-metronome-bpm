const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

// Allow unresolved asset modules for audio files
config.resolver.assetExts = [...config.resolver.assetExts, 'mp3', 'wav'];
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
};

module.exports = config;
