"""
Demo gearbox for INSIDE (rule book Part 19.3, Phase 1a).

A made-up teaching model used to build and test the viewer. It is not a copy
of any real product, so its sizes are design choices, not facts.

Run (from the repository root):
    python assets-src/demo-gearbox/gearbox.py

Writes assets-src/demo-gearbox/build/demo-gearbox.raw.glb and
demo-gearbox.design.json (tooth counts). finish.ts then turns the raw file
into the published model (see README.md in this folder).

Rules followed (Part 8):
- Every part is a labelled child of one assembly; label = part id in the JSON.
- build123d works in millimetres and Z up. export_gltf converts to metres.
  finish.ts bakes the Y-up turn into the geometry.
  Axis mapping, build123d -> glTF: (x, y, z) -> (x, z, -y).
- The model is centred on x = 0 and y = 0 here (x = 0, z = 0 in glTF) and
  rests on z = 0 here (y = 0 in glTF).
- Each moving part's origin is on its own shaft axis (the real rotation axis).
  The shafts run along build123d Y, which becomes the glTF Z axis.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

from build123d import (
    Align,
    Axis,
    Box,
    Compound,
    Cylinder,
    Location,
    Polyline,
    Pos,
    Solid,
    chamfer,
    extrude,
    fillet,
    make_face,
)

# ---------------------------------------------------------------------------
# Design variables (millimetres). Design choices for a made-up demo model.
# ---------------------------------------------------------------------------

MODULE = 2.0                 # gear module: pitch diameter = MODULE * teeth
PRESSURE_ANGLE_DEG = 20.0    # involute pressure angle
INPUT_TEETH = 20             # small gear on the input shaft
OUTPUT_TEETH = 40            # big gear on the output shaft -> ratio 40 / 20 = 2:1
FACE_WIDTH = 12.0            # gear thickness along the shaft
BACKLASH = 0.15              # small gap between teeth so they never touch in the mesh
ADDENDUM = 1.0 * MODULE      # tooth height above the pitch circle
DEDENDUM = 1.25 * MODULE     # tooth depth below the pitch circle

SHAFT_RADIUS = 5.0
SHAFT_HEIGHT = 54.0          # height of both shaft axes above the floor (z)
INPUT_SHAFT_Y = (-50.0, 26.0)   # input shaft sticks out of the front wall
OUTPUT_SHAFT_Y = (-26.0, 50.0)  # output shaft sticks out of the back wall
SHAFT_END_CHAMFER = 0.8
SHAFT_FLAT_DEPTH = 1.5       # flat on each outside shaft end, so turning is visible
SHAFT_FLAT_LENGTH = 16.0

BEARING_OUTER_RADIUS = 11.0
BEARING_WIDTH = 8.0          # same as the front and back wall thickness
BEARING_CHAMFER = 0.6

WALL = 6.0                   # side walls and floor
END_WALL = BEARING_WIDTH     # front and back walls hold the bearings
INNER_DEPTH = 32.0           # inside, front to back (y)
INNER_CLEARANCE_X = 6.0      # gap between gear tips and the side walls
TOP_CLEARANCE = 6.0          # gap between the big gear's tips and the cover
COVER_THICKNESS = 6.0
EDGE_FILLET = 2.0            # rounded outer vertical edges of housing and cover
COVER_CHAMFER = 1.0

LIGHTENING_HOLES = 6         # holes in the big gear's web, so turning is visible
LIGHTENING_HOLE_RADIUS = 7.0
LIGHTENING_HOLE_PCD_RADIUS = 24.0

FLANK_POINTS = 8             # points per involute flank
TIP_POINTS = 3
ROOT_POINTS = 3

_ALIGN_FLOOR = (Align.CENTER, Align.CENTER, Align.MIN)

# ---------------------------------------------------------------------------
# Derived sizes
# ---------------------------------------------------------------------------

CENTRE_DISTANCE = MODULE * (INPUT_TEETH + OUTPUT_TEETH) / 2.0   # 60 mm
INPUT_TIP_RADIUS = MODULE * INPUT_TEETH / 2.0 + ADDENDUM        # 22 mm
OUTPUT_TIP_RADIUS = MODULE * OUTPUT_TEETH / 2.0 + ADDENDUM      # 42 mm

# Place the two shafts so the gears' outline is centred on x = 0.
_left = -INPUT_TIP_RADIUS
_right = CENTRE_DISTANCE + OUTPUT_TIP_RADIUS
_shift = -(_left + _right) / 2.0
INPUT_X = _shift                        # -40 mm
OUTPUT_X = CENTRE_DISTANCE + _shift     # +20 mm

INNER_HALF_WIDTH = max(-(INPUT_X - INPUT_TIP_RADIUS), OUTPUT_X + OUTPUT_TIP_RADIUS) + INNER_CLEARANCE_X
OUTER_WIDTH = 2 * (INNER_HALF_WIDTH + WALL)          # 148 mm
OUTER_DEPTH = INNER_DEPTH + 2 * END_WALL             # 48 mm
HOUSING_HEIGHT = SHAFT_HEIGHT + OUTPUT_TIP_RADIUS + TOP_CLEARANCE   # 102 mm

assert SHAFT_HEIGHT - OUTPUT_TIP_RADIUS > WALL, "big gear would hit the floor"
assert FACE_WIDTH < INNER_DEPTH, "gears do not fit between the end walls"
assert OUTPUT_TEETH * 1.0 / INPUT_TEETH == 2.0, "the demo needs an exact 2:1 ratio"


# ---------------------------------------------------------------------------
# Gears
# ---------------------------------------------------------------------------

def _involute(alpha: float) -> float:
    return math.tan(alpha) - alpha


def gear_profile(teeth: int, phase: float) -> list[tuple[float, float]]:
    """Closed 2D outline of an involute spur gear, centred on (0, 0).

    `phase` turns the whole gear (radians). Tooth k is centred on the angle
    phase + 2*pi*k/teeth.
    """
    pitch_r = MODULE * teeth / 2.0
    base_r = pitch_r * math.cos(math.radians(PRESSURE_ANGLE_DEG))
    tip_r = pitch_r + ADDENDUM
    root_r = pitch_r - DEDENDUM
    alpha_p = math.radians(PRESSURE_ANGLE_DEG)
    # Half the tooth's angular thickness at the pitch circle, minus half the backlash.
    half_pitch = math.pi / (2 * teeth) - (BACKLASH / 2.0) / pitch_r

    def flank_angle(r: float) -> float:
        """Angle from the tooth centre line to the flank at radius r."""
        r = max(r, base_r)
        alpha_r = math.acos(base_r / r)
        return half_pitch + _involute(alpha_p) - _involute(alpha_r)

    start_r = max(root_r, base_r)
    radii = [start_r + (tip_r - start_r) * i / (FLANK_POINTS - 1) for i in range(FLANK_POINTS)]
    if root_r < base_r:
        radii = [root_r] + radii  # radial line from the root up to the base circle

    points: list[tuple[float, float]] = []

    def polar(r: float, a: float) -> tuple[float, float]:
        return (r * math.cos(a), r * math.sin(a))

    pitch_angle = 2 * math.pi / teeth
    for k in range(teeth):
        c = phase + k * pitch_angle
        # one flank, root -> tip
        for r in radii:
            points.append(polar(r, c - flank_angle(r)))
        # tip land
        a0, a1 = c - flank_angle(tip_r), c + flank_angle(tip_r)
        for i in range(1, TIP_POINTS + 1):
            points.append(polar(tip_r, a0 + (a1 - a0) * i / (TIP_POINTS + 1)))
        # other flank, tip -> root
        for r in reversed(radii):
            points.append(polar(r, c + flank_angle(r)))
        # root land to the next tooth
        b0, b1 = c + flank_angle(root_r), c + pitch_angle - flank_angle(root_r)
        for i in range(1, ROOT_POINTS + 1):
            points.append(polar(root_r, b0 + (b1 - b0) * i / (ROOT_POINTS + 1)))
    return points


def make_gear(teeth: int, phase: float, label: str, lightening_holes: bool) -> Solid:
    """Gear lying in the XZ plane, centred on the origin, axis along Y."""
    pts2d = gear_profile(teeth, phase)
    pts3d = [(x, 0.0, z) for (x, z) in pts2d]
    face = make_face(Polyline(*pts3d, close=True))
    gear = extrude(face, amount=FACE_WIDTH, dir=(0, 1, 0))
    gear = Pos(0, -FACE_WIDTH / 2.0, 0) * gear
    bore = Cylinder(SHAFT_RADIUS, FACE_WIDTH + 2, rotation=(90, 0, 0))
    gear = gear - bore
    if lightening_holes:
        for i in range(LIGHTENING_HOLES):
            a = 2 * math.pi * i / LIGHTENING_HOLES
            hole = Pos(LIGHTENING_HOLE_PCD_RADIUS * math.cos(a), 0, LIGHTENING_HOLE_PCD_RADIUS * math.sin(a)) * Cylinder(
                LIGHTENING_HOLE_RADIUS, FACE_WIDTH + 2, rotation=(90, 0, 0)
            )
            gear = gear - hole
    solid = _single_solid(gear)
    solid.label = label
    return solid


# ---------------------------------------------------------------------------
# Shafts, bearings, housing, cover
# ---------------------------------------------------------------------------

def make_shaft(y_range: tuple[float, float], flat_at_min_end: bool, label: str) -> Solid:
    """Shaft along Y, axis through the origin (moved into place by its Location)."""
    y0, y1 = y_range
    length = y1 - y0
    shaft = Pos(0, (y0 + y1) / 2.0, 0) * Cylinder(SHAFT_RADIUS, length, rotation=(90, 0, 0))
    shaft = chamfer(shaft.edges().filter_by(lambda e: e.geom_type.name == "CIRCLE"), SHAFT_END_CHAMFER)
    # A flat on the outside end shows the shaft turning.
    flat_y = y0 + SHAFT_FLAT_LENGTH / 2.0 - 1 if flat_at_min_end else y1 - SHAFT_FLAT_LENGTH / 2.0 + 1
    cutter = Pos(0, flat_y, SHAFT_RADIUS - SHAFT_FLAT_DEPTH + SHAFT_RADIUS) * Box(
        3 * SHAFT_RADIUS, SHAFT_FLAT_LENGTH + 2, 2 * SHAFT_RADIUS
    )
    solid = _single_solid(shaft - cutter)
    solid.label = label
    return solid


def make_bearing(y_centre: float, label: str) -> Solid:
    ring = Pos(0, y_centre, 0) * (
        Cylinder(BEARING_OUTER_RADIUS, BEARING_WIDTH, rotation=(90, 0, 0))
        - Cylinder(SHAFT_RADIUS, BEARING_WIDTH + 2, rotation=(90, 0, 0))
    )
    ring = chamfer(ring.edges().filter_by(lambda e: e.geom_type.name == "CIRCLE"), BEARING_CHAMFER)
    solid = _single_solid(ring)
    solid.label = label
    return solid


def make_housing() -> Solid:
    outer = Box(OUTER_WIDTH, OUTER_DEPTH, HOUSING_HEIGHT, align=_ALIGN_FLOOR)
    outer = fillet(outer.edges().filter_by(Axis.Z), EDGE_FILLET)
    inner = Pos(0, 0, WALL) * Box(2 * INNER_HALF_WIDTH, INNER_DEPTH, HOUSING_HEIGHT, align=_ALIGN_FLOOR)
    housing = outer - inner
    for x in (INPUT_X, OUTPUT_X):
        hole = Pos(x, 0, SHAFT_HEIGHT) * Cylinder(BEARING_OUTER_RADIUS, OUTER_DEPTH + 2, rotation=(90, 0, 0))
        housing = housing - hole
    solid = _single_solid(housing)
    solid.label = "housing"
    return solid


def make_cover() -> Solid:
    cover = Pos(0, 0, HOUSING_HEIGHT) * Box(OUTER_WIDTH, OUTER_DEPTH, COVER_THICKNESS, align=_ALIGN_FLOOR)
    cover = fillet(cover.edges().filter_by(Axis.Z), EDGE_FILLET)
    cover = chamfer(cover.edges().group_by(Axis.Z)[-1], COVER_CHAMFER)
    solid = _single_solid(cover)
    solid.label = "cover"
    return solid


# ---------------------------------------------------------------------------
# Helpers and assembly
# ---------------------------------------------------------------------------


def _single_solid(shape) -> Solid:  # type: ignore[no-untyped-def]
    solids = shape.solids()
    assert len(solids) == 1, f"expected one closed solid, got {len(solids)}"
    return solids[0]


def _on_axis(part: Solid, x: float) -> Solid:
    """Give a moving part its pivot: geometry stays around (0, 0), the node sits on the shaft axis."""
    part.location = Location((x, 0, SHAFT_HEIGHT))
    return part


def build() -> Compound:
    # Gear phase: the small gear has a tooth pointing at the big gear (angle 0).
    # The big gear is turned by half a tooth so a gap faces back (angle pi).
    input_gear = _on_axis(make_gear(INPUT_TEETH, 0.0, "input-gear", lightening_holes=False), INPUT_X)
    output_gear = _on_axis(
        make_gear(OUTPUT_TEETH, math.pi / OUTPUT_TEETH, "output-gear", lightening_holes=True), OUTPUT_X
    )
    input_shaft = _on_axis(make_shaft(INPUT_SHAFT_Y, flat_at_min_end=True, label="input-shaft"), INPUT_X)
    output_shaft = _on_axis(make_shaft(OUTPUT_SHAFT_Y, flat_at_min_end=False, label="output-shaft"), OUTPUT_X)

    wall_centre = INNER_DEPTH / 2.0 + END_WALL / 2.0
    bearings = [
        _on_axis(make_bearing(-wall_centre, "bearing-input-front"), INPUT_X),
        _on_axis(make_bearing(+wall_centre, "bearing-input-back"), INPUT_X),
        _on_axis(make_bearing(-wall_centre, "bearing-output-front"), OUTPUT_X),
        _on_axis(make_bearing(+wall_centre, "bearing-output-back"), OUTPUT_X),
    ]

    children = [make_housing(), make_cover(), input_shaft, output_shaft, input_gear, output_gear, *bearings]
    return Compound(label="demo-gearbox", children=children)


def main() -> None:
    from build123d import export_gltf

    out_dir = Path(__file__).resolve().parent / "build"
    out_dir.mkdir(exist_ok=True)
    out = out_dir / "demo-gearbox.raw.glb"
    assembly = build()
    bb = assembly.bounding_box()
    print(f"bounding box (mm): x {bb.min.X:.1f}..{bb.max.X:.1f}  y {bb.min.Y:.1f}..{bb.max.Y:.1f}  z {bb.min.Z:.1f}..{bb.max.Z:.1f}")
    # Fine enough for smooth shafts; the gear teeth are already polylines.
    ok = export_gltf(assembly, str(out), binary=True, linear_deflection=0.05, angular_deflection=0.2)
    if not ok:
        raise SystemExit("export_gltf failed")
    print(f"wrote {out}")
    # finish.ts reads the tooth counts from here, so the animation ratio comes
    # from the same numbers as the geometry (Part 8.4: never keyed by eye).
    design = {
        "inputTeeth": INPUT_TEETH,
        "outputTeeth": OUTPUT_TEETH,
        "movingParts": {
            "input-shaft": "input",
            "input-gear": "input",
            "output-shaft": "output",
            "output-gear": "output",
        },
    }
    (out_dir / "demo-gearbox.design.json").write_text(json.dumps(design, indent=2) + "\n")


if __name__ == "__main__":
    main()
