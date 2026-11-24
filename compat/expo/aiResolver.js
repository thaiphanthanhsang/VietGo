const path = require('path');

/** Chỉ dùng trong metro.config.js của dự án Expo Go riêng. */
function withVietGoAIFallback(config, projectRoot) {
  const previous = config.resolver?.resolveRequest;
  config.resolver = {
    ...config.resolver,
    resolveRequest(context, moduleName, platform) {
      if (
        /\/screens\/ai\/(AIAssistantScreen|AITripPlannerScreen)(\.tsx)?$/.test(
          moduleName.replace(/\\/g, '/'),
        )
      ) {
        return {
          type: 'sourceFile',
          filePath: path.resolve(
            projectRoot,
            'src/screens/ai/AIUnavailableScreen.tsx',
          ),
        };
      }
      return previous
        ? previous(context, moduleName, platform)
        : context.resolveRequest(context, moduleName, platform);
    },
  };
  return config;
}
module.exports = { withVietGoAIFallback };
