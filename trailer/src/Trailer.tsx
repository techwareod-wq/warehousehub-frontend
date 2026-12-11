import { AbsoluteFill } from "remotion"
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions"
import { fade } from "@remotion/transitions/fade"
import { slide } from "@remotion/transitions/slide"
import { wipe } from "@remotion/transitions/wipe"
import { Hook } from "./scenes/Hook"
import { AiSearch } from "./scenes/AiSearch"
import { Listings } from "./scenes/Listings"
import { Engine } from "./scenes/Engine"
import { Cta } from "./scenes/Cta"
import { C, SCENES, TRANSITION } from "./theme"

const spring = springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION })

export function Trailer() {
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENES.hook}>
          <Hook />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={spring} />
        <TransitionSeries.Sequence durationInFrames={SCENES.search}>
          <AiSearch />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({ direction: "from-right" })} timing={spring} />
        <TransitionSeries.Sequence durationInFrames={SCENES.listings}>
          <Listings />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={spring} />
        <TransitionSeries.Sequence durationInFrames={SCENES.engine}>
          <Engine />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
        <TransitionSeries.Sequence durationInFrames={SCENES.cta}>
          <Cta />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  )
}
