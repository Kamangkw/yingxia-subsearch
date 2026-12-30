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
    Back().size(25).color("#ffffff61").glass(false),
    Spacer(),
    Settings().size(25).color("#ffffff61").glass(false),
  );

  const bar =
    bottom === "live" || bottom === "replay"
      ? ReplayBar()
      : SeekBar({ timeRow: false, thickness: 1, knob: 0, track: "#ffffff26" })
          .color("#ffffff61")
          .glass(false);

  return ZStack(
    VStack({ spacing: 0 }, top.topBar()).align("top")
      .padding({ horizontal: margin, top: 12 }),
    bar.align("bottom")
      .padding({ horizontal: margin, bottom: -13 })
  );
};
