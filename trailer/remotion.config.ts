// Settings for `npx remotion render` / `npx remotion studio`.
// See https://www.remotion.dev/docs/config
import { Config } from "@remotion/cli/config"

Config.setEntryPoint("./src/index.ts")
Config.setVideoImageFormat("jpeg")
Config.setJpegQuality(95)
Config.setCodec("h264")
Config.setCrf(16)
Config.setPixelFormat("yuv420p")
Config.setOverwriteOutput(true)
