// Zen Clean (iPhone) — custom player layout, based on Yingxia's standard template.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Zen Clean (iPhone)";
export const author = "Community";
export const version = "1.0";

const look = {
  glass: {
    back: false, toolbar: false, middle: false, lists: false, choices: false, fullScreen: false, lock: false, saveFrame: false,
    time: false,
  },
  size: {
    back: 36, toolbar: 34, play: 34, skip: 52, lists: 36, choices: 30, fullScreen: 30, lock: 36, saveFrame: 44,
    inlinePlay: 50, inlineSkip: 40,
  },
  color: { icons: "#ffffffd9", title: null, played: "#ffffffd9", track: "#ffffff40", live: null },
  title: [17, "semibold"],
  time: [13, "medium"],
  seekBar: { thickness: 2, knob: 0 },
  badges: {
    size: null,
    look: null,
    tiles: null,
    show: null,
  },
  liveBadge: 12,
  logo: 1,
  margin: 16, inlineMargin: 8,
  gap: { toolbar: 0, lists: 0, middle: 20, rows: 8 },
  shade: { top: 80, bottom: 96, inlineTop: 70, inlineBottom: 80 },
};

export default ({ player }) => {
  const { inline, upright, bottom } = player;
  const { glass, size, color, gap } = look;
  const icon = (part, side) => part.size(side).color(color.icons);
  const ownRow = upright && !inline && bottom !== "live";

  const toolbar = audio => HStack({ spacing: gap.toolbar },
    Status(),
    [AirPlay(), PictureSize(), PictureAspect(), Favorite(), PictureInPicture(), ChangeSource(), SkipIntro(), audio && Audio(), Settings()]
      .filter(Boolean).map(part => icon(part, size.toolbar)),
  ).glass(glass.toolbar);
  const back = () => icon(Back(), size.back).glass(glass.back);

  const title = () => HStack({ spacing: 12 }, Title().font(...look.title).color(color.title), Spacer(), TitleStatus());

  const topRows = audio => inline
    ? HStack({ spacing: 0 }, back(), Spacer(), toolbar(audio))
    : ViewThatFits(
        HStack({ spacing: 12 }, back(), title().minWidth(160), toolbar(audio)),
        VStack({ spacing: 10, align: "trailing" }, HStack({ spacing: 12 }, back(), Spacer(), toolbar(audio)), title()),
        VStack({ spacing: 10, align: "trailing" }, HStack(Spacer(), toolbar(audio)), HStack({ spacing: 12 }, back(), title())),
      );

  const top = ViewThatFits(
    topRows(true),
    VStack({ spacing: 10, align: "trailing" }, topRows(false), icon(Audio(), size.toolbar).glass(glass.toolbar)),
  );

  const middle = HStack({ spacing: player.channelSteps ? (player.transport ? 28 : 60) : gap.middle },
    icon(SkipBack(), inline ? size.inlineSkip : size.skip).glass(glass.middle),
    icon(SkipForward(), inline ? size.inlineSkip : size.skip).glass(glass.middle),
  );

  const bottomRow = names => HStack({ spacing: gap.rows }, HStack({ spacing: gap.lists }, icon(Next(), size.lists), icon(Episodes({ names: names }), size.lists), icon(Channels({ names: names }), size.lists), icon(Guide({ names: names }), size.lists), icon(BackToLive({ names: names }), size.lists)).glass(glass.choices), Spacer(), Spacer(), HStack({ spacing: gap.lists }, icon(Unmute(), size.choices), icon(Danmaku(), size.choices), Subtitles().size(size.choices), icon(Rotate(), size.choices), icon(FullScreen(), size.fullScreen).glass(glass.fullScreen)).glass(glass.choices)).hidesWhileScrubbing();
  const rowHeight = Math.max(size.lists, size.choices, size.fullScreen);

  const bar = SeekBar({ timeRow: !(player.timeBeside && ownRow), track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(glass.time)
    .padding({ bottom: 0 });

  let controls;
  if (ownRow) {
    const row = ViewThatFits(bottomRow(true), bottomRow(false));
    controls = VStack({ spacing: gap.rows }, Rectangle().fill("clear").height(rowHeight).overlay(row), bar, ReplayBar());
  } else if (bottom === "replay") {
    const row = names => HStack({ spacing: gap.rows, align: "bottom" }, ReplayBar(), bottomRow(names));
    controls = ViewThatFits(row(true), row(false));
  } else {
    const row = names => bottomRow(names);
    controls = ZStack({ align: "top" }, bar, ViewThatFits(row(true), row(false)).height(rowHeight).hidesWhileScrubbing());
  }

  const badges = Tags({ look: look.badges.look, show: look.badges.show }).size(look.badges.size);
  if (look.badges.tiles !== null) badges.glass(look.badges.tiles);

  const below = VStack({ spacing: 2 },
    HStack({ spacing: 0, align: "bottom" }, Logo().scale(look.logo), Spacer(), badges).hidesWhileScrubbing(),
    controls,
  ).padding({ bottom: 0, leading: 0 });

  const lockSide = player.lockOnRight ? "trailing" : "leading", otherSide = player.lockOnRight ? "leading" : "trailing"
  return ZStack(
    Shade("top", inline ? look.shade.inlineTop : look.shade.top),
    Shade("bottom", inline ? look.shade.inlineBottom : look.shade.bottom),
    ZStack(
      top.topBar().align("topTrailing").padding({ top: 0 }),
      below.align("bottomTrailing"),
    ).padding(inline ? look.inlineMargin : look.margin),
    middle.hidesWhileScrubbing().padding({ top: 0 }),
    icon(SaveFrame(), size.saveFrame).glass(glass.saveFrame).padding({ horizontal: look.margin }).align(otherSide),
  );
};
