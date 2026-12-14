"""Shared matplotlib style for blog charts: SVG, 720 wide like the other post figures, white surface.

    import sys; sys.path.insert(0, '<site>/scripts')
    from blog_chart import new_figure, line, bars, save
    fig, ax = new_figure(height=320)
    line(ax, [1, 2, 3], [0.8, 0.6, 0.5], '기준선')
    line(ax, [1, 2, 3], [0.7, 0.4, 0.3], '개선안', slot=1)
    save(fig, 'public/blog-assets/<slug>/loss.svg')

Colors: the dataviz reference categorical palette in its validated order (white surface, every adjacent pair
passes the colorblind and normal-vision checks). Slots 1 to 4 (orange, aqua, yellow, magenta) are under 3:1
contrast on white, so line() and bars() always name their marks directly; text itself stays in the ink colors.
Text stays text in the SVG, set in the same font stack as the hand-drawn figures. Layout is measured with
NanumGothic, which is installed on the build server.
"""
import re

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402

SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
INK, INK_2, GRID, AXIS, SURFACE = '#191919', '#666666', '#e7e7e7', '#c2c2c2', '#ffffff'
WIDTH = 720  # SVG user units, the width every post figure is drawn at
SCALE = 1.5  # written size, so the chart fills the text column like the other figures
FONT_STACK = "Pretendard, 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"

plt.rcParams.update({
    'font.family': 'NanumGothic',
    'font.size': 12,
    'svg.fonttype': 'none',
    'axes.unicode_minus': False,
    'figure.dpi': 72,  # 1 pt = 1 SVG unit, so sizes below are in the 720-wide figure's units
    'figure.facecolor': SURFACE,
    'axes.facecolor': SURFACE,
    'axes.edgecolor': AXIS,
    'axes.linewidth': 1,
    'axes.spines.top': False,
    'axes.spines.right': False,
    'axes.spines.left': False,
    'axes.grid': True,
    'axes.grid.axis': 'y',
    'axes.axisbelow': True,
    'grid.color': GRID,
    'grid.linewidth': 1,
    'axes.labelcolor': INK_2,
    'axes.labelsize': 12,
    'xtick.color': INK_2,
    'ytick.color': INK_2,
    'xtick.labelsize': 11,
    'ytick.labelsize': 11,
    'ytick.left': False,
    'legend.frameon': False,
    'legend.fontsize': 11,
})


def new_figure(height=320):
    """A figure 720 units wide; leave room on the right for end labels."""
    fig, ax = plt.subplots(figsize=(WIDTH / 72, height / 72))
    fig.subplots_adjust(left=0.08, right=0.86, top=0.94, bottom=0.14)
    return fig, ax


def line(ax, x, y, name, slot=0, fmt='{:g}'):
    """2px line, an end dot with a white ring, and the name and last value at the end in ink."""
    color = SERIES[slot]
    ax.plot(x, y, color=color, linewidth=2, solid_capstyle='round', solid_joinstyle='round', zorder=3)
    ax.scatter([x[-1]], [y[-1]], s=64, color=color, edgecolors=SURFACE, linewidths=2, zorder=4)
    ax.annotate(f'{name} {fmt.format(y[-1])}', (x[-1], y[-1]), xytext=(8, 0), textcoords='offset points',
                va='center', color=INK, fontsize=11, annotation_clip=False)


def bars(ax, labels, values, slot=0, fmt='{:g}', horizontal=True):
    """Bars at most 24 units thick from one baseline, value at the tip in ink. Horizontal fits Korean labels."""
    n = len(values)
    span = ax.get_window_extent().height if horizontal else ax.get_window_extent().width
    thick = min(0.7, 24 / max(span / n, 1))
    pos = range(n)
    if horizontal:
        drawn = ax.barh(pos, values, height=thick, color=SERIES[slot], zorder=3)
        ax.set_yticks(list(pos), labels)
        # Make room on the left for the longest row label so Korean names are never cut off.
        fig = ax.figure
        fig.canvas.draw()
        widest = max(t.get_window_extent().width for t in ax.get_yticklabels())
        fig.subplots_adjust(left=(widest + 16) / fig.bbox.width)
        ax.invert_yaxis()
        ax.grid(axis='y', visible=False)
        ax.grid(axis='x', visible=True)
        ax.spines['left'].set_visible(True)
        ax.spines['bottom'].set_visible(False)
        ax.tick_params(axis='x', bottom=False)
    else:
        drawn = ax.bar(pos, values, width=thick, color=SERIES[slot], zorder=3)
        ax.set_xticks(list(pos), labels)
    ax.bar_label(drawn, labels=[fmt.format(v) for v in values], padding=4, color=INK, fontsize=11)


def save(fig, path):
    """Write the SVG at 1.5x its 720-unit viewBox and swap the measuring font for the site's font stack."""
    fig.savefig(path, format='svg', metadata={'Date': None})
    plt.close(fig)
    with open(path, encoding='utf-8') as f:
        svg = f.read()
    svg = re.sub(r'width="([\d.]+)pt" height="([\d.]+)pt"',
                 lambda m: f'width="{float(m[1]) * SCALE:g}" height="{float(m[2]) * SCALE:g}"', svg, count=1)
    svg = svg.replace("'NanumGothic'", FONT_STACK)  # matplotlib writes style="font: 11px 'NanumGothic'"
    with open(path, 'w', encoding='utf-8') as f:
        f.write(svg)
