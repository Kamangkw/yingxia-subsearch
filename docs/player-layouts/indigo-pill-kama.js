// Indigo Pill — single floating glass capsule at the bottom with an indigo progress bar.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Indigo Pill (iPad/Mac)";
export const author = "Community";
export const version = "1.0";

const INDIGO = "#6366f180";
const GLASS_PILL = { style: "clear", radius: 28, tint: "#0d0f1a66" };
const GLASS_CHIP = { style: "clear" };

export default ({ player }) => {
  const { inline, upright, bottom } = player;
  const margin = inline ? 8 : 16;
  const isLive = bottom === "live";

  const top = inline
    ? HStack({ spacing: 8 }, Back().size(31).glass(GLASS_CHIP), Spacer(), Settings().size(30).glass(GLASS_CHIP))
    : ViewThatFits(
        HStack(
          { spacing: 10 },
          Back().size(40).glass(GLASS_CHIP),
          Title().font(16, "semibold").color("#ffffff"),
          Spacer(),
          TitleStatus(),
          HStack(
            { spacing: 2 },
            Status(),
            AirPlay().size(36),
            PictureInPicture().size(36),
            ChangeSource().size(36),
            SkipIntro().size(36),
            Audio().size(36),
            Favorite().size(36),
            PictureSize().size(36),
            PictureAspect().size(36),
            Settings().size(36),
          ).glass(GLASS_CHIP),
        ),
        VStack(
          { spacing: 8, align: "leading" },
          HStack(
            { spacing: 8 },
            Back().size(40).glass(GLASS_CHIP),
            Title().font(15, "semibold").color("#ffffff"),
            Spacer(),
            Settings().size(36).glass(GLASS_CHIP),
          ),
          HStack(
            { spacing: 2 },
            Status(),
            AirPlay().size(34),
            PictureInPicture().size(34),
            ChangeSource().size(34),
            Audio().size(34),
            Favorite().size(34),
          ).glass(GLASS_CHIP),
        ),
      );

  const bar = SeekBar({ timeRow: false, thickness: 1, knob: 5, track: "#ffffff38" })
    .font(12, "semibold")
    .color(INDIGO)
    .glass(false);

  const pillButtons = (names) =>
    HStack(
      { spacing: 6 },
      SkipBack().size(32).glass(false),
      PlayPause().size(40).color("#ffffff").glass(false).keepsPlace(),
      SkipForward().size(32).glass(false),
      Spacer(),
      LiveBadge().size(11).color(INDIGO),
      Next().size(32).glass(false),
      Episodes({ names }).size(32).glass(false),
      Channels({ names }).size(32).glass(false),
      Guide({ names }).size(32).glass(false),
      BackToLive({ names }).size(32).glass(false),
      Unmute().size(32).glass(false),
      Danmaku().size(32).glass(false),
      Subtitles().size(32).glass(false),
      Speed().size(32).glass(false),
      Rotate().size(32).glass(false),
      FullScreen().size(32).glass(false),
    );

  const pill = VStack(
    { spacing: inline ? 4 : 6 },
    isLive ? ReplayBar() : bar,
    ViewThatFits(pillButtons(!upright && !inline), pillButtons(false)),
  )
    .padding({ horizontal: 14, vertical: inline ? 8 : 10 })
    .glass(GLASS_PILL);

  const badges = Tags({ look: "capsules", show: ["resolution", "range", "codec"] }).size(11).glass(false);
  const metaRow = HStack({ spacing: 8, align: "bottom" }, Logo().scale(0.9), Spacer(), badges).hidesWhileScrubbing();

  const lockSide = player.lockOnRight ? "trailing" : "leading";
  const otherSide = player.lockOnRight ? "leading" : "trailing";

  return ZStack(
    Shade("top", inline ? 60 : 120),
    Shade("bottom", inline ? 85 : 150),
    ZStack(
      top.topBar().align("top"),
      VStack({ spacing: 6 }, metaRow, pill).align("bottom"),
    ).padding(margin),
    Lock().size(42).glass(GLASS_CHIP).padding({ horizontal: margin }).align(lockSide),
    SaveFrame().size(42).glass(GLASS_CHIP).padding({ horizontal: margin }).align(otherSide),
  );
};
