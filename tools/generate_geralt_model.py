#!/usr/bin/env python3
"""Generate a low-poly OBJ model of Geralt of Rivia.

The model is intentionally simple and dependency-free: it builds a stylized
white-haired monster hunter with armor, wolf medallion, facial scar, and twin
swords using primitive meshes.
"""

from __future__ import annotations

import math
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "assets" / "models"
OBJ_PATH = MODEL_DIR / "geralt_of_rivia_low_poly.obj"
MTL_PATH = MODEL_DIR / "geralt_of_rivia_low_poly.mtl"


MATERIALS = {
    "skin": (0.78, 0.58, 0.45),
    "scar": (0.55, 0.06, 0.04),
    "amber_eye": (0.95, 0.62, 0.12),
    "white_hair": (0.90, 0.88, 0.80),
    "dark_leather": (0.08, 0.07, 0.06),
    "black_leather": (0.02, 0.02, 0.02),
    "chainmail": (0.42, 0.43, 0.43),
    "armor_plate": (0.22, 0.23, 0.24),
    "brown_leather": (0.24, 0.12, 0.05),
    "silver": (0.80, 0.82, 0.82),
    "steel": (0.58, 0.62, 0.64),
    "gold": (0.82, 0.60, 0.18),
    "wolf_dark": (0.12, 0.13, 0.14),
}


class Mesh:
    def __init__(self) -> None:
        self.vertices: list[tuple[float, float, float]] = []
        self.faces: list[tuple[str, list[int]]] = []

    def add_vertex(self, point: tuple[float, float, float]) -> int:
        self.vertices.append(point)
        return len(self.vertices)

    def add_face(self, material: str, indices: list[int]) -> None:
        self.faces.append((material, indices))

    def add_box(
        self,
        center: tuple[float, float, float],
        size: tuple[float, float, float],
        material: str,
    ) -> None:
        cx, cy, cz = center
        sx, sy, sz = (dimension / 2.0 for dimension in size)
        corners = [
            (cx - sx, cy - sy, cz - sz),
            (cx + sx, cy - sy, cz - sz),
            (cx + sx, cy + sy, cz - sz),
            (cx - sx, cy + sy, cz - sz),
            (cx - sx, cy - sy, cz + sz),
            (cx + sx, cy - sy, cz + sz),
            (cx + sx, cy + sy, cz + sz),
            (cx - sx, cy + sy, cz + sz),
        ]
        v = [self.add_vertex(point) for point in corners]
        for face in (
            [v[0], v[1], v[2], v[3]],
            [v[4], v[7], v[6], v[5]],
            [v[0], v[4], v[5], v[1]],
            [v[1], v[5], v[6], v[2]],
            [v[2], v[6], v[7], v[3]],
            [v[3], v[7], v[4], v[0]],
        ):
            self.add_face(material, face)

    def add_cylinder(
        self,
        center: tuple[float, float, float],
        radius: float,
        depth: float,
        axis: str,
        material: str,
        segments: int = 12,
    ) -> None:
        cx, cy, cz = center
        lower: list[int] = []
        upper: list[int] = []

        for index in range(segments):
            angle = (math.tau * index) / segments
            a = math.cos(angle) * radius
            b = math.sin(angle) * radius
            if axis == "x":
                lower.append(self.add_vertex((cx - depth / 2, cy + a, cz + b)))
                upper.append(self.add_vertex((cx + depth / 2, cy + a, cz + b)))
            elif axis == "y":
                lower.append(self.add_vertex((cx + a, cy - depth / 2, cz + b)))
                upper.append(self.add_vertex((cx + a, cy + depth / 2, cz + b)))
            elif axis == "z":
                lower.append(self.add_vertex((cx + a, cy + b, cz - depth / 2)))
                upper.append(self.add_vertex((cx + a, cy + b, cz + depth / 2)))
            else:
                raise ValueError(f"unsupported axis: {axis}")

        for index in range(segments):
            next_index = (index + 1) % segments
            self.add_face(
                material,
                [lower[index], lower[next_index], upper[next_index], upper[index]],
            )
        self.add_face(material, list(reversed(lower)))
        self.add_face(material, upper)

    def add_sphere(
        self,
        center: tuple[float, float, float],
        radius: tuple[float, float, float],
        material: str,
        segments: int = 14,
        rings: int = 7,
        theta_start: float = 0.0,
        theta_end: float = math.pi,
    ) -> None:
        cx, cy, cz = center
        rx, ry, rz = radius
        ring_vertices: list[list[int]] = []

        for ring in range(rings + 1):
            theta = theta_start + (theta_end - theta_start) * ring / rings
            z = math.cos(theta)
            ring_radius = math.sin(theta)
            row = []
            for segment in range(segments):
                phi = math.tau * segment / segments
                row.append(
                    self.add_vertex(
                        (
                            cx + math.cos(phi) * ring_radius * rx,
                            cy + math.sin(phi) * ring_radius * ry,
                            cz + z * rz,
                        )
                    )
                )
            ring_vertices.append(row)

        for ring in range(rings):
            for segment in range(segments):
                next_segment = (segment + 1) % segments
                self.add_face(
                    material,
                    [
                        ring_vertices[ring][segment],
                        ring_vertices[ring][next_segment],
                        ring_vertices[ring + 1][next_segment],
                        ring_vertices[ring + 1][segment],
                    ],
                )

    def add_prism(
        self,
        points: list[tuple[float, float]],
        z_bottom: float,
        z_top: float,
        material: str,
    ) -> None:
        bottom = [self.add_vertex((x, y, z_bottom)) for x, y in points]
        top = [self.add_vertex((x, y, z_top)) for x, y in points]
        count = len(points)
        for index in range(count):
            next_index = (index + 1) % count
            self.add_face(
                material,
                [bottom[index], bottom[next_index], top[next_index], top[index]],
            )
        self.add_face(material, list(reversed(bottom)))
        self.add_face(material, top)


def write_materials(path: Path) -> None:
    lines: list[str] = []
    for name, (red, green, blue) in MATERIALS.items():
        lines.extend(
            [
                f"newmtl {name}",
                f"Kd {red:.3f} {green:.3f} {blue:.3f}",
                "Ka 0.040 0.040 0.040",
                "Ks 0.180 0.180 0.180",
                "Ns 32.000",
                "",
            ]
        )
    path.write_text("\n".join(lines), encoding="utf-8")


def add_sword(
    mesh: Mesh,
    x: float,
    y: float,
    z: float,
    tilt: float,
    blade_material: str,
) -> None:
    """Add a sword on the character's back.

    The sword is built from short boxes arranged diagonally; this keeps the OBJ
    portable without depending on transform matrices or external libraries.
    """

    steps = 9
    blade_length = 1.15
    for step in range(steps):
        fraction = step / (steps - 1)
        cx = x + (fraction - 0.5) * tilt
        cz = z + (fraction - 0.5) * blade_length
        mesh.add_box((cx, y, cz), (0.035, 0.030, 0.145), blade_material)

    guard_z = z - blade_length / 2 - 0.02
    guard_x = x - tilt / 2
    mesh.add_box((guard_x, y, guard_z), (0.24, 0.040, 0.035), "gold")
    mesh.add_cylinder((guard_x, y, guard_z - 0.17), 0.035, 0.25, "z", "brown_leather")
    mesh.add_sphere((guard_x, y, guard_z - 0.31), (0.045, 0.045, 0.045), "gold", 10, 5)


def build_model() -> Mesh:
    mesh = Mesh()

    # Feet, legs, and boots.
    mesh.add_box((-0.18, -0.02, 0.07), (0.18, 0.34, 0.14), "black_leather")
    mesh.add_box((0.18, -0.02, 0.07), (0.18, 0.34, 0.14), "black_leather")
    mesh.add_cylinder((-0.18, 0.00, 0.41), 0.085, 0.58, "z", "dark_leather")
    mesh.add_cylinder((0.18, 0.00, 0.41), 0.085, 0.58, "z", "dark_leather")
    mesh.add_box((-0.18, -0.09, 0.56), (0.20, 0.04, 0.18), "brown_leather")
    mesh.add_box((0.18, -0.09, 0.56), (0.20, 0.04, 0.18), "brown_leather")

    # Torso armor and layered belts.
    mesh.add_box((0.00, 0.00, 0.88), (0.50, 0.25, 0.52), "chainmail")
    mesh.add_box((0.00, -0.13, 0.99), (0.43, 0.035, 0.38), "armor_plate")
    mesh.add_box((0.00, -0.16, 0.79), (0.56, 0.060, 0.07), "brown_leather")
    mesh.add_box((0.00, -0.17, 0.70), (0.48, 0.055, 0.06), "dark_leather")
    mesh.add_box((0.00, -0.20, 0.79), (0.075, 0.020, 0.090), "gold")

    # Shoulders, arms, gloves.
    mesh.add_sphere((-0.34, -0.01, 1.10), (0.13, 0.10, 0.10), "armor_plate", 10, 5)
    mesh.add_sphere((0.34, -0.01, 1.10), (0.13, 0.10, 0.10), "armor_plate", 10, 5)
    mesh.add_cylinder((-0.43, 0.00, 0.86), 0.060, 0.42, "z", "dark_leather")
    mesh.add_cylinder((0.43, 0.00, 0.86), 0.060, 0.42, "z", "dark_leather")
    mesh.add_box((-0.43, -0.02, 0.61), (0.13, 0.11, 0.14), "black_leather")
    mesh.add_box((0.43, -0.02, 0.61), (0.13, 0.11, 0.14), "black_leather")

    # Neck, head, eyes, and the familiar scar over the left eye.
    mesh.add_cylinder((0.00, 0.00, 1.23), 0.070, 0.12, "z", "skin")
    mesh.add_sphere((0.00, -0.01, 1.43), (0.17, 0.14, 0.20), "skin", 16, 8)
    mesh.add_sphere((-0.058, -0.145, 1.46), (0.019, 0.010, 0.012), "amber_eye", 8, 4)
    mesh.add_sphere((0.058, -0.145, 1.46), (0.019, 0.010, 0.012), "amber_eye", 8, 4)
    mesh.add_box((-0.082, -0.157, 1.46), (0.018, 0.010, 0.150), "scar")

    # White hair cap, side strands, and a ponytail.
    mesh.add_sphere((0.00, -0.01, 1.55), (0.18, 0.145, 0.105), "white_hair", 16, 5, 0.0, math.pi * 0.72)
    for side in (-1, 1):
        mesh.add_box((side * 0.145, -0.055, 1.34), (0.045, 0.045, 0.30), "white_hair")
        mesh.add_box((side * 0.105, -0.140, 1.35), (0.035, 0.030, 0.20), "white_hair")
    mesh.add_cylinder((0.00, 0.105, 1.24), 0.045, 0.45, "z", "white_hair")
    mesh.add_sphere((0.00, 0.105, 1.47), (0.055, 0.050, 0.055), "white_hair", 10, 5)

    # Wolf medallion with ears and snout.
    mesh.add_cylinder((0.00, -0.175, 0.99), 0.060, 0.020, "y", "silver", 6)
    mesh.add_box((0.00, -0.190, 0.96), (0.055, 0.020, 0.035), "wolf_dark")
    mesh.add_prism([(-0.045, -0.190), (-0.020, -0.190), (-0.034, -0.225)], 1.020, 1.060, "wolf_dark")
    mesh.add_prism([(0.020, -0.190), (0.045, -0.190), (0.034, -0.225)], 1.020, 1.060, "wolf_dark")

    # Twin swords carried on the back.
    add_sword(mesh, -0.12, 0.165, 1.14, 0.34, "steel")
    add_sword(mesh, 0.12, 0.195, 1.12, -0.34, "silver")

    # Ground-neutral stance shadow plate for scale reference.
    mesh.add_cylinder((0.00, 0.00, -0.010), 0.42, 0.020, "z", "wolf_dark", 24)

    return mesh


def write_obj(mesh: Mesh, path: Path) -> None:
    lines = [
        "# Low-poly Geralt of Rivia fan model generated by tools/generate_geralt_model.py",
        f"mtllib {MTL_PATH.name}",
        "o geralt_of_rivia_low_poly",
        "",
    ]

    for x, y, z in mesh.vertices:
        lines.append(f"v {x:.5f} {y:.5f} {z:.5f}")

    lines.append("")
    active_material = ""
    for material, indices in mesh.faces:
        if material != active_material:
            lines.append(f"usemtl {material}")
            active_material = material
        lines.append("f " + " ".join(str(index) for index in indices))

    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    mesh = build_model()
    write_materials(MTL_PATH)
    write_obj(mesh, OBJ_PATH)
    print(f"Wrote {OBJ_PATH.relative_to(ROOT)}")
    print(f"Wrote {MTL_PATH.relative_to(ROOT)}")
    print(f"Vertices: {len(mesh.vertices)}")
    print(f"Faces: {len(mesh.faces)}")


if __name__ == "__main__":
    main()
