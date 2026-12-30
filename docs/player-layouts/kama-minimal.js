// Kama Minimal — custom player layout, based on Yingxia's standard template.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Kama Minimal";
export const author = "Kama";
export const version = "1.0";

const look = {
  glass: {
    back: false, toolbar: false, middle: false, lists: false, choices: false, fullScreen: false, lock: false, saveFrame: false,
    time: false,
  },
  size: {
    back: 27, toolbar: 27, play: 68, skip: 52, lists: 36, choices: 36, fullScreen: 23, lock: 44, saveFrame: 44,
    inlinePlay: 50, inlineSkip: 40,
  },
  color: { icons: "#ffffff70", title: null, played: "#ffffff70", track: "#ffffff26", live: null },
  title: [17, "semibold"],
  time: [9, "regular"],
  seekBar: { thickness: 1, knob: 1 },
  badges: {
    size: null,
    look: null,
    tiles: null,
    show: null,
  },
  liveBadge: 12,
  logo: 1,
  margin: 17, inlineMargin: 8,
  gap: { toolbar: 0, lists: 0, middle: 20, rows: 14 },
  shade: { top: 0, bottom: 0, inlineTop: 0, inlineBottom: 0 },
};

export default ({ player }) => {
  const { inline, upright, bottom } = player;
  const { glass, size, color, gap } = look;
  const icon = (part, side) => part.size(side).color(color.icons);
  const ownRow = upright && !inline && bottom !== "live";

  const toolbar = audio => HStack({ spacing: gap.toolbar },
    [Settings()]
      .filter(Boolean).map(part => icon(part, size.toolbar)),
  ).glass(glass.toolbar);
  const back = () => icon(Back(), size.back).glass(glass.back);

  const title = () => HStack({ spacing: 12 }, Spacer());

  const topRows = audio => inline
    ? HStack({ spacing: 0 }, back(), Spacer(), toolbar(audio))
    : ViewThatFits(
        HStack({ spacing: 12 }, back(), title().minWidth(160), toolbar(audio)),
        VStack({ spacing: 10, align: "trailing" }, HStack({ spacing: 12 }, back(), Spacer(), toolbar(audio)), title()),
        VStack({ spacing: 10, align: "trailing" }, HStack(Spacer(), toolbar(audio)), HStack({ spacing: 12 }, back(), title())),
      );

  const top = topRows(false);

  const middle = Spacer();

  const lists = names => HStack({ spacing: gap.lists },
    [].map(part => icon(part, size.lists)),
  ).glass(glass.lists);
  const choices = () => [
    HStack({ spacing: gap.lists }, ).glass(glass.choices),
    icon(FullScreen(), size.fullScreen).glass(glass.fullScreen),
  ];
  const rowHeight = Math.max(size.lists, size.choices, size.fullScreen);

  const bar = SeekBar({ timeRow: false, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(glass.time)
    .padding({ bottom: -13 });

  let controls;
  if (ownRow) {
    const row = ViewThatFits(
      HStack({ spacing: gap.rows }, lists(true), Spacer(), choices()),
      ZStack(lists(false).align("leading"), HStack({ spacing: gap.rows }, choices()).align("trailing")),
    ).hidesWhileScrubbing();
    controls = VStack({ spacing: gap.rows }, bar, ReplayBar(), Rectangle().fill("clear").height(rowHeight).overlay(row));
  } else if (bottom === "replay") {
    const row = names => HStack({ spacing: gap.rows, align: "bottom" },
      ReplayBar(), HStack({ spacing: gap.rows }, lists(names), choices()).hidesWhileScrubbing());
    controls = ViewThatFits(row(true), row(false));
  } else {
    const row = names => HStack({ spacing: gap.rows }, Spacer(), lists(names), choices());
    controls = ZStack({ align: "top" }, bar, ViewThatFits(row(true), row(false)).height(rowHeight).hidesWhileScrubbing());
  }

  const badges = Tags({ look: look.badges.look, show: look.badges.show }).size(look.badges.size);
  if (look.badges.tiles !== null) badges.glass(look.badges.tiles);

  const below = VStack({ spacing: 2 },
    HStack({ spacing: 0, align: "bottom" }, Spacer()).hidesWhileScrubbing(),
    controls,
  ).padding({ bottom: 10 });

  const lockSide = player.lockOnRight ? "trailing" : "leading", otherSide = player.lockOnRight ? "leading" : "trailing";
  return ZStack(
    Shade("top", inline ? look.shade.inlineTop : look.shade.top),
    Shade("bottom", inline ? look.shade.inlineBottom : look.shade.bottom),
    ZStack(
      top.topBar().align("topTrailing"),
      below.align("bottomTrailing"),
    ).padding(inline ? look.inlineMargin : look.margin),
    middle.hidesWhileScrubbing(),
  );
};
