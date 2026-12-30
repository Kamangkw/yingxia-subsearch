// Thumb Pro Minimal — back, settings, seek bar, full screen only.
export const name = "Thumb Pro Minimal";
export const author = "Kama";
export const version = "1.0";
const EMBER = "#fb71854f";
const PAD = { style: "clear", radius: 18, tint: "#18101666" };
export default ({ player }) => {
  const { inline, bottom } = player;
  const margin = inline ? 8 : 14;
  const top = HStack({ spacing: 8 }, Back().size(31).glass(PAD), Spacer(), Settings().size(32).glass(PAD));
  const bar = bottom === "live" || bottom === "replay" ? ReplayBar()
    : SeekBar({ timeRow: false, thickness: 1, knob: 4, track: "#ffffff44" }).font(13, "semibold").color(EMBER).glass(false);
  const bottomRow = HStack({ spacing: 4 }, Spacer(), FullScreen().size(38).glass(false));
  return ZStack(
    Shade("top", inline ? 56 : 110),
    Shade("bottom", inline ? 60 : 100),
    ZStack(top.topBar().align("top"), VStack({ spacing: 2 }, bar, bottomRow).align("bottom")).padding(margin),
  );
};
