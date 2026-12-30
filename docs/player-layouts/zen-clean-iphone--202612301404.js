// Zen Clean — maximum picture, almost invisible controls: back, whisper-thin bar, play/pause, minimal toggles.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Zen Clean (iPhone)";
export const author = "Community";
export const version = "1.0";

export default ({ player }) => {
  const { inline, bottom } = player;
  const margin = inline ? 8 : 16;

  const top = HStack(
    { spacing: 8 },
    Back().size(36).color("#ffffffd9").glass(false),
    Spacer(),
    Settings().size(34).color("#ffffff99").glass(false),
  );

  const bar =
    bottom === "live" || bottom === "replay"
      ? ReplayBar()
      : SeekBar({ timeRow: false, thickness: 2, knob: 0, track: "#ffffff26" })
          .color("#ffffffcc")
          .glass(false);

  const bottomRow = HStack(
    { spacing: 10 },
    PlayPause().size(34).color("#ffffffd9").glass(false).keepsPlace(),
    Text(player.time).font(12, "medium").color("#ffffffb3"),
    Spacer(),
    LiveBadge().size(10).color("#ff453a"),
    Subtitles().size(30).glass(false),
    Speed().size(30).color("#ffffff99").glass(false),
    FullScreen().size(30).color("#ffffff99").glass(false),
  );

  const lockSide = player.lockOnRight ? "trailing" : "leading";

  return ZStack(
    Shade("top", inline ? 44 : 80),
    Shade("bottom", inline ? 60 : 96),
    ZStack(
      top.topBar().align("top"),
      VStack({ spacing: 6 }, bar, bottomRow).align("bottom"),
    ).padding(margin),
    Lock().size(36).color("#ffffff99").glass(false).padding({ horizontal: margin }).align(lockSide),
  );
};
