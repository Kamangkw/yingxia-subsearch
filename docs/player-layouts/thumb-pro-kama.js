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
    !inline && Title().font(16, "semibold").color("#ffffff"),
    Spacer(),
    !inline && TitleStatus(),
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
    SkipBack().size(44).glass(PAD),
    PlayPause().size(58).color("#ffffff").glass({ style: "clear", radius: 29, tint: "#fb71854f55" }).keepsPlace(),
    SkipForward().size(44).glass(PAD),
    Spacer(),
    Next().size(44).glass(PAD),
    Episodes({ names: false }).size(44).glass(PAD),
  );

  const thumbBar = HStack(
    { spacing: 4 },
    Danmaku().size(38).glass(false),
    Subtitles().size(38).glass(false),
    Speed().size(38).glass(false),
    Audio().size(38).glass(false),
    ChangeSource().size(38).glass(false),
    SkipIntro().size(38).glass(false),
    Spacer(),
    Unmute().size(38).glass(false),
    AirPlay().size(38).glass(false),
    PictureInPicture().size(38).glass(false),
    Favorite().size(38).glass(false),
    Rotate().size(38).glass(false),
    FullScreen().size(38).glass(false),
  )
    .padding({ horizontal: 8, vertical: 6 })
    .glass(PAD)
    .hidesWhileScrubbing();

  const liveRow = HStack(
    { spacing: 6 },
    LiveBadge().size(11).color(EMBER),
    Channels({ names: false }).size(38).glass(PAD),
    Guide({ names: false }).size(38).glass(PAD),
    BackToLive({ names: false }).size(38).glass(PAD),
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
    Lock().size(42).glass(PAD).padding({ horizontal: margin }).align(lockSide),
    SaveFrame().size(42).glass(PAD).padding({ horizontal: margin }).align(otherSide),
  );
};
