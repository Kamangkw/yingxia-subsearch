// Thumb Pro (iPhone) — custom player layout, based on Yingxia's standard template.
// Built for Yingxia 1.8.70+ Player Layouts (iPhone & iPad).

export const name = "Thumb Pro (iPhone)";
export const author = "Community";
export const version = "1.0";

const look = {
  glass: {
    back: false, toolbar: false, middle: false, lists: false, choices: false, fullScreen: false, lock: false, saveFrame: false,
    time: false,
  },
  size: {
    back: 33, toolbar: 32, play: 58, skip: 44, lists: 36, choices: 35, fullScreen: 35, lock: 42, saveFrame: 42,
    inlinePlay: 50, inlineSkip: 40,
  },
  color: { icons: "#fb7185cf", title: null, played: "#fb71859c", track: "#ffffff4f", live: null },
  title: [18, "semibold"],
  time: [9, "medium"],
  seekBar: { thickness: 1, knob: 2 },
  badges: {
    size: null,
    look: null,
    tiles: null,
    show: null,
  },
  liveBadge: 12,
  logo: 1,
  margin: 6, inlineMargin: 2,
  gap: { toolbar: 1, lists: 0, middle: 20, rows: 0 },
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

  const title = () => Spacer();

  const topRows = audio => inline
    ? HStack({ spacing: 0 }, back(), Spacer(), toolbar(audio))
    : ViewThatFits(
        HStack({ spacing: 12 }, back(), title().minWidth(160), toolbar(audio)),
        VStack({ spacing: 10, align: "trailing" }, HStack({ spacing: 12 }, back(), Spacer(), toolbar(audio)), title()),
        VStack({ spacing: 10, align: "trailing" }, HStack(Spacer(), toolbar(audio)), HStack({ spacing: 12 }, back(), title())),
      );

  const top = topRows(false);

  const middle = Spacer();

  const bottomRow = names => HStack({ spacing: gap.rows }, Spacer(), Spacer(), HStack({ spacing: gap.lists }, icon(FullScreen(), size.fullScreen).glass(glass.fullScreen).color("#ffffff")).glass(glass.choices)).hidesWhileScrubbing();
  const rowHeight = Math.max(size.lists, size.choices, size.fullScreen);

  const bar = ZStack({ align: "leading" }, Capsule().fill("#ffffff4f").height(1), Capsule().fill("#fb71859c").height(1).width(player.progress), Icon("star.fill").size(16).color("#ffffffa6").offset(player.progress)).height(28).onDrag(player.scrub)
    .padding({ bottom: -20 });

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


  const below = VStack({ spacing: 2 },
    
    controls,
  ).padding({ bottom: 5, leading: 0 });

  const lockSide = player.lockOnRight ? "trailing" : "leading", otherSide = player.lockOnRight ? "leading" : "trailing"
  return ZStack(
    Shade("top", inline ? look.shade.inlineTop : look.shade.top),
    Shade("bottom", inline ? look.shade.inlineBottom : look.shade.bottom),
    ZStack(
      top.topBar().align("topTrailing").padding({ top: 0 }),
      below.align("bottomTrailing"),
    ).padding(inline ? look.inlineMargin : look.margin),
    middle.hidesWhileScrubbing().padding({ top: 0 }),
  );
};
