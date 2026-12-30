// Thumb Pro — big thumb-friendly controls anchored at the bottom for effortless one-hand binge watching.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Thumb Pro (iPhone)";
export const author = "Community";
export const version = "1.0";

const EMBER = "#fb71854f";
const PAD = { style: "clear", radius: 18, tint: "#18101666" };

export default ({ player }) => {
  const { inline, bottom } = player;
  const margin = inline ? 8 : 14;

  const top = HStack(
    { spacing: 8 },
    Back().size(31).glass(PAD),
    
    Spacer(),
    
    Settings().size(32).glass(PAD),
  );

  const bar =
    bottom === "live" || bottom === "replay"
      ? ReplayBar()
      : SeekBar({ timeRow: false, thickness: 1, knob: 4, track: "#ffffff44" })
          .font(13, "semibold")
          .color(EMBER)
          .glass(false);

  const bigRow = HStack(
    { spacing: 10 },
    
    
    
    Spacer(),
    
    
  );

  const thumbBar = HStack(
    { spacing: 4 },
    
    
    
    
    
    
    Spacer(),
    
    
    
    
    
    FullScreen().size(38).glass(false),
  )
    .padding({ horizontal: 8, vertical: 6 })
    .glass(PAD)
    .hidesWhileScrubbing();

  const liveRow = HStack(
    { spacing: 6 },
    
    
    
    
    Spacer(),
  );

  const lockSide = player.lockOnRight ? "trailing" : "leading";
  const otherSide = player.lockOnRight ? "leading" : "trailing";

  return ZStack(
    Shade("top", inline ? 56 : 110),
    Shade("bottom", inline ? 110 : 210),
    ZStack(
      top.topBar().align("top"),
      VStack({ spacing: inline ? 6 : 8 }, bottom === "live" ? liveRow : null, bar, bigRow, thumbBar).align("bottom"),
    ).padding(margin),
    
    
  );
};
