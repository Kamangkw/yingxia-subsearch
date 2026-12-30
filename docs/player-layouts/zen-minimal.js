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
    Back().size(24).color("#ffffff7d").glass(true),
    Spacer(),
    Settings().size(24).color("#ffffff7d").glass(true),
  );

  const bar =
    bottom === "live" || bottom === "replay"
      ? ReplayBar()
      : SeekBar({ timeRow: false, thickness: 1, knob: 0, track: "#ffffff26" })
          .color("#ffffff7d")
          .glass(true);

  const bottomRow = HStack(
    { spacing: 14 },
    Spacer(),
    FullScreen().size(22).color("#ffffff7d").glass(true),
  );

  return ZStack(
    VStack({ spacing: 0 }, top.topBar()).align("top")
      .padding({ horizontal: margin, top: 12 }),
    VStack({ spacing: 0 }, bottomRow).align("bottom")
      .padding({ horizontal: margin, bottom: 10 }),
    bar.align("bottom")
      .padding({ horizontal: margin, bottom: -11 })
  );
};
