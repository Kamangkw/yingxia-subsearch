// Zen Minimal — custom player layout.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Zen Minimal";
export const author = "Kama";
export const version = "1.0";

export default ({ player }) => {
  const { inline, bottom } = player;
  const margin = inline ? Math.min(17, 8) : 17;

  const top = HStack(
    { spacing: 14 },
    Back().size(27).color("#ffffff70").glass(false),
    Spacer(),
    Settings().size(27).color("#ffffff70").glass(false),
  );

  const bar =
    bottom === "live" || bottom === "replay"
      ? ReplayBar()
      : SeekBar({ timeRow: false, thickness: 1, knob: 1, track: "#ffffff26" })
          .color("#ffffff70")
          .glass(false);

  const bottomRow = HStack(
    { spacing: 14 },
    Spacer(),
    FullScreen().size(23).color("#ffffff70").glass(false),
  );

  return ZStack(
    VStack({ spacing: 0 }, top.topBar()).align("top")
      .padding({ horizontal: margin, top: 12 }),
    VStack({ spacing: 0 }, bottomRow).align("bottom")
      .padding({ horizontal: margin, bottom: 10 }),
    bar.align("bottom")
      .padding({ horizontal: margin, bottom: -13 })
  );
};
