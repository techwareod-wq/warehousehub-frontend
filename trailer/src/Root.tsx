import { Composition } from "remotion"
import { Trailer } from "./Trailer"
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./theme"

export function RemotionRoot() {
  return <Composition id="Trailer" component={Trailer} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
}
